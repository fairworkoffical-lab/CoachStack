import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { createServiceRoleClient } from '@/lib/supabase-server';

// Configure the SMTP transporter using Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    // Parse text fields
    const type = formData.get('type') as string;
    const description = formData.get('description') as string;
    const userName = formData.get('userName') as string;
    const userRole = formData.get('userRole') as string;
    const instituteName = formData.get('instituteName') as string;

    // Parse file attachment if it exists
    const screenshotFile = formData.get('screenshot') as File | null;
    
    let attachments = [];
    let screenshotUrl = "";

    if (screenshotFile && screenshotFile.size > 0) {
      const buffer = Buffer.from(await screenshotFile.arrayBuffer());
      
      // 1. Prepare for Email Attachment
      attachments.push({
        filename: screenshotFile.name,
        content: buffer
      });

      // 2. Upload to Supabase Storage for Google Sheets link
      try {
        const supabase = await createServiceRoleClient();
        const fileName = `${Date.now()}-${screenshotFile.name}`;
        
        // Auto-create bucket if it doesn't exist
        await supabase.storage.createBucket('support-attachments', { public: true }).catch(() => {});
        
        const { error: uploadError } = await supabase.storage
          .from('support-attachments')
          .upload(fileName, buffer, {
            contentType: screenshotFile.type,
            upsert: true
          });

        if (!uploadError) {
          const { data: { publicUrl } } = supabase.storage
            .from('support-attachments')
            .getPublicUrl(fileName);
          screenshotUrl = publicUrl;
        } else {
          console.error("Supabase Storage Error:", uploadError);
        }
      } catch (storageErr) {
        console.error("Failed to host screenshot:", storageErr);
      }
    }

    const emailSubject = `[${type}] Support Ticket from ${userName}`;
    const emailHtmlBody = `
      <h2>New Support Ticket</h2>
      <p><strong>Type:</strong> ${type}</p>
      <p><strong>User:</strong> ${userName} (${userRole})</p>
      <p><strong>Institute:</strong> ${instituteName}</p>
      <hr />
      <h3>Description:</h3>
      <p style="white-space: pre-wrap; font-family: sans-serif;">${description}</p>
    `;

    // 1. Send email using Nodemailer (if credentials exist)
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        await transporter.sendMail({
          from: `"CoachStack Support" <${process.env.SMTP_USER}>`,
          to: process.env.SMTP_USER, // Send to yourself
          replyTo: process.env.SMTP_USER, // Replies go to admin
          subject: emailSubject,
          html: emailHtmlBody,
          attachments: attachments.length > 0 ? attachments : undefined
        });
        console.log("Email sent successfully!");
      } catch (emailError) {
        console.error("Failed to send email:", emailError);
      }
    } else {
      console.log("Skipping email: SMTP credentials not provided.");
    }

    // 2. Upload to Google Sheets (if Webhook URL exists)
    if (process.env.GOOGLE_SHEETS_WEBHOOK_URL) {
      try {
        await fetch(process.env.GOOGLE_SHEETS_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type,
            userName,
            userRole,
            instituteName,
            description,
            screenshotUrl
          })
        });
        console.log("Uploaded to Google Sheets!");
      } catch (sheetError) {
        console.error("Failed to upload to Google Sheets:", sheetError);
      }
    } else {
      console.log("Skipping Google Sheets: Webhook URL not provided.");
    }

    return NextResponse.json({ success: true });

  } catch (err: any) {
    console.error('Support API Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

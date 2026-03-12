'use client';

import { use, useState, useEffect } from 'react';
import { useApp } from '../../layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Save, ArrowLeft, Trophy } from 'lucide-react';
import { formatDate, getScoreColor } from '@/lib/utils';
import { toast } from 'sonner';
import { handleSaveError } from '@/lib/handle-error';
import Link from 'next/link';

export default function TestScoreEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { tests, students, batches, testResults, updateTestResults, profile } = useApp();
  
  const test = tests.find(t => t.id === id);
  const batch = test ? batches.find(b => b.id === test.batch_id) : null;
  const enrolledStudents = batch ? students.filter(s => s.batch_id === batch.id && s.is_active) : [];
  
  // Local state for scores being edited (keys = student IDs, values = max_marks or null)
  const [scores, setScores] = useState<Record<string, string>>({});
  
  // Initialize scores from existing results
  useEffect(() => {
    if (test) {
      const initialScores: Record<string, string> = {};
      testResults.filter(r => r.test_id === test.id).forEach(r => {
        initialScores[r.student_id] = r.marks_obtained !== null ? r.marks_obtained.toString() : '';
      });
      setScores(initialScores);
    }
  }, [test, testResults]);

  if (!test) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-2">
        <p className="text-[#94A3B8]">Test not found.</p>
        <Link href="/tests"><Button variant="outline" size="sm"><ArrowLeft className="w-4 h-4 mr-1" /> Back to Tests</Button></Link>
      </div>
    );
  }

  const handleScoreChange = (studentId: string, value: string) => {
    // Prevent negative and strictly only numbers and empty strings
    if (value !== '' && !/^\d*\.?\d*$/.test(value)) return;
    
    // Check max marks but allow deleting
    if (value !== '' && parseFloat(value) > test.max_marks) {
      toast.error(`Cannot exceed maximum marks (${test.max_marks})`);
      return;
    }
    
    if (value !== '' && parseFloat(value) < 0) return;
    
    setScores(prev => ({ ...prev, [studentId]: value }));
  };

  const handleSaveAll = () => {
    try {
      const resultsToSave = Object.entries(scores)
        .filter(([_, value]) => value !== '')
        .map(([studentId, value]) => ({
          id: crypto.randomUUID(),
          test_id: test.id,
          student_id: studentId,
          marks_obtained: parseFloat(value),
          remarks: null,
          created_at: new Date().toISOString()
        }));

      // Find students in batch who weren't given a score and mark them as 0 or null?
      // For now, only save the ones explicitly typed in.
      updateTestResults(test.id, resultsToSave);
      toast.success(`Scores saved for ${resultsToSave.length} students`);
    } catch (err) {
      handleSaveError('test', err);
    }
  };

  // Live Leaderboard Calculation
  const leaderboard = Object.entries(scores)
    .filter(([_, val]) => val !== '')
    .map(([studentId, val]) => {
      const student = students.find(s => s.id === studentId);
      const marks = parseFloat(val);
      const pct = Math.round((marks / test.max_marks) * 100);
      return { studentId, name: student?.full_name || 'Unknown', marks, pct };
    })
    .sort((a, b) => b.marks - a.marks); // Sorted descending

  // Stats
  const avgMarks = leaderboard.length ? Math.round(leaderboard.reduce((s, x) => s + x.marks, 0) / leaderboard.length) : 0;
  const highest = leaderboard.length > 0 ? leaderboard[0] : null;
  const lowest = leaderboard.length > 0 ? leaderboard[leaderboard.length - 1] : null;
  const passCount = leaderboard.filter(x => x.pct >= 50).length;
  const passPct = leaderboard.length ? Math.round((passCount / leaderboard.length) * 100) : 0;

  return (
    <>
      <div className="mb-4 text-sm text-[#1A56DB]">
        <Link href="/tests" className="flex items-center gap-1 hover:underline w-max">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Tests
        </Link>
      </div>

      <PageHeader title={test.title} description={`${test.subject || 'General'} • Max Marks: ${test.max_marks}`}>
        <div className="flex gap-2">
          {batch && <Badge variant="outline" className="border-[#1A56DB] text-[#1A56DB]">{batch.name}</Badge>}
          {test.test_date && <Badge variant="outline">{formatDate(test.test_date)}</Badge>}
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COMPONENT — SCORE ENTRY */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden flex-1">
            <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <h3 className="font-semibold text-[#0F172A]">Enter Scores</h3>
              <p className="text-xs text-[#475569]">{enrolledStudents.length} students in this batch.</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-left text-xs text-[#475569] uppercase font-semibold">
                    <th className="p-4 w-[50%]">Student Name</th>
                    <th className="p-4">Marks Obtained (/{test.max_marks})</th>
                    <th className="p-4 text-center">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {enrolledStudents.map(student => {
                    const val = scores[student.id] || '';
                    const numVal = parseFloat(val);
                    const pct = !isNaN(numVal) ? Math.round((numVal / test.max_marks) * 100) : null;
                    
                    return (
                      <tr key={student.id} className="hover:bg-[#F8FAFC]">
                        <td className="p-4 font-medium text-[#0F172A]">{student.full_name}</td>
                        <td className="p-4">
                          <Input
                            type="text"
                            inputMode="decimal"
                            value={val}
                            onChange={(e) => handleScoreChange(student.id, e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'e' || e.key === 'E' || e.key === '+' || e.key === '-') e.preventDefault() }}
                            placeholder="Score"
                            className="max-w-[120px] font-medium"
                          />
                        </td>
                        <td className="p-4 text-center">
                          {pct !== null ? (
                            <span className={`font-bold ${getScoreColor(pct).replace('bg-', 'text-').replace('-50', '-600')}`}>{pct}%</span>
                          ) : (
                            <span className="text-[#94A3B8]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {enrolledStudents.length === 0 && (
                    <tr><td colSpan={3} className="p-8 text-center text-[#94A3B8]">No students enrolled in this batch.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC]">
              <Button onClick={handleSaveAll} className="w-full sm:w-auto bg-[#1A56DB] hover:bg-[#1245B4] text-white">
                <Save className="w-4 h-4 mr-2" /> Save All Scores
              </Button>
            </div>
          </div>
          
          {/* STATS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="stat-card shadow-none">
              <p className="text-xs text-[#94A3B8]">Class Average</p>
              <p className="text-xl font-bold text-[#0F172A]">{avgMarks} <span className="text-sm font-normal text-[#94A3B8]">/ {test.max_marks}</span></p>
            </div>
            <div className="stat-card shadow-none border-[#1A56DB] bg-blue-50">
              <p className="text-xs text-[#1A56DB]">Highest Score</p>
              <p className="text-xl font-bold text-[#1A56DB]">{highest?.marks || 0}</p>
              <p className="text-[10px] text-[#1A56DB] mt-1 truncate">{highest?.name || '—'}</p>
            </div>
            <div className="stat-card shadow-none">
              <p className="text-xs text-[#94A3B8]">Lowest Score</p>
              <p className="text-xl font-bold text-[#475569]">{lowest?.marks || 0}</p>
              <p className="text-[10px] text-[#475569] mt-1 truncate">{lowest?.name || '—'}</p>
            </div>
            <div className="stat-card shadow-none border-green-200 bg-green-50">
              <p className="text-xs text-green-700">Pass Percentage</p>
              <p className="text-xl font-bold text-green-700">{passPct}%</p>
              <p className="text-[10px] text-green-600 mt-1">&ge; 50% passing</p>
            </div>
          </div>
        </div>

        {/* RIGHT COMPONENT — LIVE LEADERBOARD */}
        <div className="lg:col-span-5 xl:col-span-4 max-h-[calc(100vh-160px)] sticky top-6">
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-[#E2E8F0] bg-gradient-to-r from-amber-50 to-[#F8FAFC] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-[#0F172A]">Live Leaderboard</h3>
              </div>
              <Badge className="bg-white text-amber-600 border-amber-200 shadow-sm">{leaderboard.length} Scored</Badge>
            </div>
            
            <div className="flex-1 overflow-y-auto p-0">
              {leaderboard.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#94A3B8] italic">Start entering scores to see the leaderboard.</div>
              ) : (
                <ul className="divide-y divide-[#F1F5F9]">
                  {leaderboard.map((ld, idx) => (
                    <li key={ld.studentId} className={`flex items-center gap-4 p-4 ${getScoreColor(ld.pct)}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${idx === 0 ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-400' : idx === 1 ? 'bg-slate-200 text-slate-700' : idx === 2 ? 'bg-orange-100 text-orange-800' : 'bg-transparent text-[#94A3B8] font-normal'}`}>
                        {idx + 1}
                      </div>
                      <div className="flex-1 truncate">
                        <p className={`font-semibold text-sm truncate ${idx < 3 ? 'text-[#0F172A]' : 'text-[#475569]'}`}>{ld.name}</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${getScoreColor(ld.pct).replace('bg-', 'text-').replace('-50', '-700')}`}>{ld.marks} <span className="text-xs font-normal opacity-70">({ld.pct}%)</span></p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

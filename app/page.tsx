'use client';

import { useState } from 'react';

export default function Home() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '분석 중 오류가 발생했습니다.');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans p-6 md:p-12">
      <main className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <div className="space-y-4 text-center md:text-left">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            AI 학생 행동 기록 시스템
          </h1>
          <p className="text-zinc-400 text-lg">
            선생님이 작성한 자유 텍스트를 AI가 분석하여 학생별로 자동 기록합니다.
          </p>
        </div>

        {/* Input Form */}
        <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="behavior-text" className="block text-sm font-medium text-zinc-400">
                학생 행동 입력
              </label>
              <textarea
                id="behavior-text"
                rows={6}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-zinc-100 placeholder:text-zinc-600 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none resize-none"
                placeholder="예: 1번 김철수가 오늘 수업 시간에 발표를 아주 잘했습니다. 3번 박지민은 친구를 도와주었습니다."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !text.trim()}
              className={`w-full py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-2 ${loading || !text.trim()
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20 active:scale-[0.98]'
                }`}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  분석 및 기록 중...
                </>
              ) : (
                '분석 및 스프레드시트 기록'
              )}
            </button>
          </form>
        </section>

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/20 border border-red-800/50 text-red-400 p-4 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* Results Section */}
        {result && (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <span className="w-2 h-8 bg-emerald-500 rounded-full"></span>
              분석 결과
            </h2>
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-zinc-800/50 text-zinc-400 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4 font-medium">번호</th>
                      <th className="px-6 py-4 font-medium">이름</th>
                      <th className="px-6 py-4 font-medium">기록된 행동</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {result.map((item, index) => (
                      <tr key={index} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="px-6 py-4 text-zinc-300 font-mono">{item.번호}</td>
                        <td className="px-6 py-4 font-medium text-emerald-400">{item.이름}</td>
                        <td className="px-6 py-4 text-zinc-400 whitespace-pre-wrap">{item.행동}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

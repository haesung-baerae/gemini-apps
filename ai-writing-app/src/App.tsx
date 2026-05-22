import React, { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import ReactMarkdown from 'react-markdown';
import './App.css';

export default function App() {
  const [inputText, setInputText] = useState<string>('');
  const [outputText, setOutputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleCorrectText = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('VITE_GEMINI_API_KEY가 설정되지 않았습니다. .env.local 파일을 확인해주세요.');
      }

      const ai = new GoogleGenerativeAI(apiKey);
      const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });

      const systemPrompt = `아래 공부 내용을 다음 규칙으로만 정리해줘:
1. 오탈자, 맞춤법 교정
2. 핵심 개념이나 용어는 **볼드** 처리
3. 말투, 내용, 문체는 절대 바꾸지 말 것
4. 줄바꿈으로 읽기 쉽게만

공부 내용:
`;

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: systemPrompt + inputText }] }]
      });

      const responseText = result.response.text();
      setOutputText(responseText);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'API 호출 중 알 수 없는 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="title">AI 공부 내용 다듬기</h1>
      <p className="subtitle">맞춤법 교정과 핵심 용어 강조를 자동으로 수행합니다.</p>

      {error && <div className="error-message">{error}</div>}

      <div className="editor-grid">
        {/* 입력 영역 */}
        <div>
          <div className="section-title">원문 입력</div>
          <textarea
            className="textarea"
            placeholder="여기에 다듬을 공부 내용을 입력하세요..."
            value={inputText}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setInputText(e.target.value)}
            disabled={isLoading}
          />
        </div>

        {/* 출력 영역 - 마크다운 렌더링 */}
        <div>
          <div className="section-title">교정 결과 미리보기</div>
          {outputText ? (
            <div className="textarea output-area">
              <ReactMarkdown>{outputText}</ReactMarkdown>
            </div>
          ) : (
            <div className="textarea output-placeholder">
              교정 결과가 여기에 표시됩니다.
            </div>
          )}
        </div>
      </div>

      <div className="button-container">
        <button
          className="submit-btn"
          onClick={handleCorrectText}
          disabled={isLoading || !inputText.trim()}
        >
          {isLoading ? '교정 중...' : '교정하기'}
        </button>
      </div>
    </div>
  );
}
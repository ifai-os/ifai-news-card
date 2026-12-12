import { describe, expect, it } from 'vitest';
import { readCompletionText } from '../services/layoutModel';

describe('readCompletionText', () => {
  it('reads a JSON answer with the Studio gateway keep-alive spaces in front', () => {
    const body = '     \n {"choices":[{"message":{"content":"# 标题"}}]}';
    expect(readCompletionText(body)).toBe('# 标题');
  });

  it('reads an SSE stream', () => {
    const body = 'data: {"choices":[{"delta":{"content":"# 标"}}]}\n\ndata: {"choices":[{"delta":{"content":"题"}}]}\n\ndata: [DONE]\n';
    expect(readCompletionText(body)).toBe('# 标题');
  });

  it('turns a gateway error body into an error', () => {
    expect(() => readCompletionText('{"error":{"message":"quota"}}')).toThrow('quota');
  });
});

import { isRestrictedModel } from '../services/layoutModel';

describe('isRestrictedModel', () => {
  it('hides the pipeline-only dealign Qwen and keeps the rest', () => {
    expect(isRestrictedModel('llama/qwen4-35b-a3b-dealign:Q4_K_M')).toBe(true);
    expect(isRestrictedModel('auto/gemini-4-hydrogen')).toBe(false);
    expect(isRestrictedModel('llama/gemma-4-26b')).toBe(false);
  });
});

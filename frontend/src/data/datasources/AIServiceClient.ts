/**
 * Provider-agnostic adapter cho AI provider (Gemini/OpenAI — chưa chốt provider cụ thể, SAD §10.2).
 * Implement contract thật (request/response shape) khi implement feature đầu tiên cần gọi AI.
 */

export interface AnalyzeMealInput {
  imageBase64: string;
}

export interface AnalyzeMealResult {
  foodName: string;
  calories: number;
  // TODO: bổ sung macro fields (protein/carb/fat) khi API spec AI provider được xác định
}

export interface AIServiceClient {
  analyzeMeal(input: AnalyzeMealInput): Promise<AnalyzeMealResult>;
}

// TODO: implement adapter thật (Gemini hoặc OpenAI) khi feature Meal Logging bắt đầu — xem `frontend-feature` skill
export const aiServiceClient: AIServiceClient = {
  analyzeMeal() {
    throw new Error('AIServiceClient not implemented yet');
  },
};

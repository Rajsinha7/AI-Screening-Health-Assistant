import { z } from 'zod';

export const StageEnum = z.enum([
  'greeting',
  'name',
  'main_concern',
  'duration',
  'severity',
  'related_symptoms',
  'follow_up',
  'completed',
]);

export const CollectedDataSchema = z.object({
  name: z.string().nullable().optional().transform((val) => val ?? undefined),
  mainConcern: z.string().nullable().optional().transform((val) => val ?? undefined),
  symptoms: z.array(z.string()).nullable().optional().transform((val) => val ?? []),
  duration: z.string().nullable().optional().transform((val) => val ?? undefined),
  severity: z.string().nullable().optional().transform((val) => val ?? undefined),
  relatedSymptoms: z.array(z.string()).nullable().optional().transform((val) => val ?? []),
  additionalInformation: z.array(z.string()).nullable().optional().transform((val) => val ?? []),
});

export const TurnResponseSchema = z.object({
  response: z.string().min(1, 'Response cannot be empty'),
  stage: StageEnum,
  shouldContinue: z.boolean().default(true),
  collectedData: CollectedDataSchema,
  isUrgent: z.boolean().nullable().optional().transform((val) => val ?? false),
  urgentRecommendation: z.string().nullable().optional().transform((val) => val ?? undefined),
});

export type TurnResponseInput = z.infer<typeof TurnResponseSchema>;

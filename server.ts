import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Define schema enum in local scope to avoid compilation errors
enum SchemaType {
  STRING = "STRING",
  NUMBER = "NUMBER",
  INTEGER = "INTEGER",
  BOOLEAN = "BOOLEAN",
  ARRAY = "ARRAY",
  OBJECT = "OBJECT",
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Lazy initialize Gemini client to prevent crashes if key is initially absent
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient() {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is missing. Please set it in Settings > Secrets.");
      }
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // API: Analyze decision
  app.post("/api/analyze-decision", async (req, res) => {
    try {
      const { dilemma, options: customOptions, userGoal } = req.body;

      if (!dilemma) {
        return res.status(400).json({ error: "Dilemma / Decision description is required." });
      }

      const client = getGeminiClient();

      // Formulate a robust prompt for the model
      let prompt = `Analyze the following decision dilemma: "${dilemma}".`;
      if (customOptions && Array.isArray(customOptions) && customOptions.length >= 2) {
        prompt += ` The specific options to compare are: ${customOptions.map(o => `"${o}"`).join(" vs ")}.`;
      } else {
        prompt += ` Identify the two or three most primary options or courses of action representing this dilemma automatically (e.g. "Do X" vs "Don't Do X", or specific alternatives).`;
      }

      if (userGoal && userGoal.trim() !== "") {
        prompt += ` Keep in mind that the user's primary goal, core values, or priority for this decision is: "${userGoal}". Heavy up the scoring and considerations towards aligning with this goal.`;
      }

      prompt += `
Generate a balanced, comprehensive, and objective decision-making analysis. You must output:
1. An overarching title for the decision.
2. A list of compared options.
3. Pros & Cons for each option (3-4 significant pros and 3-4 significant cons each) with realistic default importance weights (1 to 5).
4. A standard SWOT Analysis (Strengths, Weaknesses, Opportunities, Threats) for this overall decision context.
5. A comparison table comparing the options across 3-4 key criteria (like Cost, Risk, Growth, Happiness, Effort). Higher scores in criteria rating should indicate a better/more favorable situation for that option (1 to 5 score).
6. A definitive, well-reasoned Recommendation of one option, including a confidence score (1 to 100), a persuasive tiebreaker factor details (why this option ultimately wins), and 3 helpful next steps.

Please ensure the generated content is deep, professional, and practical. Avoid boilerplate. Ensure IDs in pros/cons are simple lowercase, hyphenated slugs unique to each option.`;

      // Define the response schema matching our DecisionAnalysis interface in /src/types.ts
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: SchemaType.OBJECT as any,
            properties: {
              title: {
                type: SchemaType.STRING as any,
                description: "Clean, professional, and concise title for the overall decision."
              },
              options: {
                type: SchemaType.ARRAY as any,
                items: { type: SchemaType.STRING as any },
                description: "List of compared options (e.g., ['Option A', 'Option B'])."
              },
              recommendation: {
                type: SchemaType.OBJECT as any,
                properties: {
                  recommendedOption: { type: SchemaType.STRING as any, description: "The exact name of the option that is recommended." },
                  confidenceScore: { type: SchemaType.INTEGER as any, description: "A score from 1 (completely tied/unsure) to 100 (absolute certainty)." },
                  tiebreakerReason: { type: SchemaType.STRING as any, description: "The key tipping point factor that broke the tie." },
                  nextSteps: {
                    type: SchemaType.ARRAY as any,
                    items: { type: SchemaType.STRING as any },
                    description: "3 concrete, actionable next steps for the user."
                  }
                },
                required: ["recommendedOption", "confidenceScore", "tiebreakerReason", "nextSteps"]
              },
              prosCons: {
                type: SchemaType.ARRAY as any,
                description: "Pros and Cons for each evaluated option.",
                items: {
                  type: SchemaType.OBJECT as any,
                  properties: {
                    option: { type: SchemaType.STRING as any, description: "The name of the option." },
                    pros: {
                      type: SchemaType.ARRAY as any,
                      items: {
                        type: SchemaType.OBJECT as any,
                        properties: {
                          id: { type: SchemaType.STRING as any, description: "Unique slug id (e.g. 'flexibility-pro')." },
                          text: { type: SchemaType.STRING as any, description: "A clear, compelling pro point." },
                          category: { type: SchemaType.STRING as any, description: "Single-word high level category, e.g. 'Financial', 'Lifestyle', 'Growth'." },
                          defaultWeight: { type: SchemaType.INTEGER as any, description: "Standard importance weight of this point on a 1-5 scale." }
                        },
                        required: ["id", "text", "category", "defaultWeight"]
                      }
                    },
                    cons: {
                      type: SchemaType.ARRAY as any,
                      items: {
                        type: SchemaType.OBJECT as any,
                        properties: {
                          id: { type: SchemaType.STRING as any, description: "Unique slug id (e.g. 'commute-con')." },
                          text: { type: SchemaType.STRING as any, description: "A clear, compelling con point." },
                          category: { type: SchemaType.STRING as any, description: "Single-word high level category, e.g. 'Financial', 'Stress', 'Time'." },
                          defaultWeight: { type: SchemaType.INTEGER as any, description: "Standard negative weight/importance of this point on a 1-5 scale." }
                        },
                        required: ["id", "text", "category", "defaultWeight"]
                      }
                    }
                  },
                  required: ["option", "pros", "cons"]
                }
              },
              swot: {
                type: SchemaType.OBJECT as any,
                properties: {
                  strengths: { type: SchemaType.ARRAY as any, items: { type: SchemaType.STRING as any }, description: "Strengths of the context/situation" },
                  weaknesses: { type: SchemaType.ARRAY as any, items: { type: SchemaType.STRING as any }, description: "Weaknesses of the context/situation" },
                  opportunities: { type: SchemaType.ARRAY as any, items: { type: SchemaType.STRING as any }, description: "Opportunities of the overall decision" },
                  threats: { type: SchemaType.ARRAY as any, items: { type: SchemaType.STRING as any }, description: "Threats/risks of the overall decision" }
                },
                required: ["strengths", "weaknesses", "opportunities", "threats"]
              },
              comparisonTable: {
                type: SchemaType.ARRAY as any,
                description: "Comparing features across general parameters",
                items: {
                  type: SchemaType.OBJECT as any,
                  properties: {
                    criterionName: { type: SchemaType.STRING as any, description: "A criterion standard, e.g., 'Cost', 'Time Requirement', 'Career Impact'" },
                    description: { type: SchemaType.STRING as any, description: "General description of this parameter." },
                    ratings: {
                      type: SchemaType.ARRAY as any,
                      items: {
                        type: SchemaType.OBJECT as any,
                        properties: {
                          option: { type: SchemaType.STRING as any, description: "Option name matching options array." },
                          description: { type: SchemaType.STRING as any, description: "How this option fares in this criterion." },
                          score: { type: SchemaType.INTEGER as any, description: "A score from 1 (poor/difficult) to 5 (excellent/favorable) for this option in this specific aspect." }
                        },
                        required: ["option", "description", "score"]
                      }
                    }
                  },
                  required: ["criterionName", "description", "ratings"]
                }
              }
            },
            required: ["title", "options", "recommendation", "prosCons", "swot", "comparisonTable"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response output returned from Gemini API");
      }

      const cleanJson = JSON.parse(responseText.trim());
      res.json(cleanJson);
    } catch (error: any) {
      console.error("Error analyzing decision:", error);
      res.status(500).json({
        error: error.message || "An unexpected error occurred while running the AI tiebreaker.",
        details: error.toString()
      });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Start the server
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}/`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});

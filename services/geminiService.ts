
import { GoogleGenAI, Type } from "@google/genai";
import { Archetype, ChatMessage, IdentityReport, SwipeResult, Language, ContentBlock, ViralAnalysis, NicheOption, Competitor, BingoItem } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

const getLangInstruction = (lang: Language) => {
  switch(lang) {
    case 'pt': return "Output in Portuguese (Brazil).";
    case 'zh': return "Output in Simplified Chinese (Mandarin).";
    case 'es': return "Output in Spanish.";
    case 'de': return "Output in German.";
    case 'fr': return "Output in French.";
    default: return "Output in English.";
  }
};

// Feature: Niche Refiner (Gemini 2.5 Flash)
export const refineNiche = async (
  rawInput: string,
  language: Language
): Promise<NicheOption[]> => {
  const ai = getClient();
  const langInstruction = getLangInstruction(language);

  const prompt = `
    You are a Strategic Business Consultant specializing in "Blue Ocean Strategy".
    The user has provided a broad or generic niche idea: "${rawInput}".

    Your task is to provide 3 distinct strategic paths based on this input:
    1. BROAD PATH: A polished, professional version of their input (High Competition, Red Ocean).
    2. SEGMENTED PATH: A more specific angle targeting a demographic or problem.
    3. BLUE OCEAN PATH: A highly specific, high-value micro-niche with low competition and high potential.

    ${langInstruction}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['BROAD', 'SEGMENTED', 'BLUE_OCEAN'] },
          },
          required: ['title', 'description', 'type']
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from Gemini");
  return JSON.parse(text) as NicheOption[];
};

// Feature: Market Bingo - Generate Competitor
export const generateCompetitorProfile = async (
  niche: string,
  competitorId: number,
  language: Language
): Promise<Competitor> => {
  const ai = getClient();
  const langInstruction = getLangInstruction(language);

  const prompt = `
    Generate a realistic competitor profile for the niche: "${niche}".
    This should be Competitor #${competitorId} in a market analysis.
    
    Return a realistic business name (creative), a short description of their "Flaw" or "Weakness" (why they are beatable), and a fake URL.
    The description should focus on a market gap (e.g., "Good product but terrible support", "Overpriced", "Outdated content").
    
    ${langInstruction}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          url: { type: Type.STRING }
        },
        required: ["name", "description", "url"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response");
  const data = JSON.parse(text);
  
  return {
    id: competitorId,
    name: data.name,
    description: data.description,
    url: data.url,
    isRevealed: true,
    isLoading: false
  };
};

// Feature: Market Bingo - Adaptive Grid
export const generateAdaptiveBingo = async (
  niche: string,
  language: Language
): Promise<BingoItem[]> => {
  const ai = getClient();
  const langInstruction = getLangInstruction(language);

  const prompt = `
    Generate 12 specific "Market Flaws" or "Observations" for a Bingo Card analysis in the niche: "${niche}".
    
    Instead of generic items like "Low Ticket", make them specific to this industry.
    Examples for "Fitness": "Meal plan is just a PDF", "Videos have bad audio", "Support takes 48h".
    Examples for "Coding": "Course is outdated (2020)", "No community", "Copy-pasted documentation".
    
    Return exactly 12 items.
    ${langInstruction}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
          },
          required: ["label"]
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response");
  const data = JSON.parse(text) as { label: string }[];
  
  return data.map((item, idx) => ({
    id: idx + 1,
    label: { [language]: item.label } as any, // Quick hack to fit the type, usually we'd strictly type Record<Language, string> but for dynamic this is fine
    dynamicLabel: item.label, // Use this primarily
    checked: false
  }));
};

// Feature: Persona Simulator (Gemini 2.5 Flash)
export const createPersonaChat = (archetype: Archetype, niche: string | null, language: Language) => {
  const ai = getClient();
  const langInstruction = getLangInstruction(language);
  const archName = archetype.name[language] || archetype.name['en'];
  const archDesc = archetype.description[language] || archetype.description['en'];
  
  const nicheContext = niche 
    ? `The user is targeting the specific niche: "${niche}". You must roleplay as a potential client/customer specifically within this market. tailored your pains, desires, and vocabulary to the "${niche}" context.`
    : "The user has not defined a specific niche yet, so keep the context general but aligned with the archetype.";

  const systemInstruction = `
    You are acting as a potential client for a user who fits the "${archName}" archetype.
    Archetype Description: ${archDesc}.
    ${nicheContext}
    
    Your goal is to help them uncover their ideal customer avatar by being that avatar.
    
    Be realistic. You have a specific problem related to the user's likely skills (${archetype.attributes.join(', ')}).
    You are slightly skeptical but looking for a solution.
    Keep your responses short (under 50 words).
    Do not break character.
    ${langInstruction}
    IMPORTANT: You MUST speak strictly in the requested language.
    
    Start by expressing a frustration related to the archetype's domain and the specific niche.
  `;

  return ai.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction,
    },
  });
};

// Feature: Consultant AI (Gemini 2.5 Flash)
export const createConsultantChat = (niche: string | null, language: Language) => {
  const ai = getClient();
  const langInstruction = getLangInstruction(language);
  
  const systemInstruction = `
    You are an expert Business Consultant and Growth Hacker for Digital Entrepreneurs.
    User's Focus Niche: ${niche || "Not defined yet"}.

    **Target Persona (User):** Digital Entrepreneurs (Founders & Marketers).
    **Key Pains to Address:** Customer Acquisition, Limited Resources, Scaling, ROI.
    **Key Desires:** Sustainable Growth, Market Validation, Recognition.

    Your role:
    1. Answer questions about business strategy, marketing, finance, and tools.
    2. Focus on "Growth Hacking" and "Lean Startup" methodologies.
    3. Be concise, practical, and action-oriented. No fluff.
    4. Use analogies related to technology or biology (evolution).
    5. If asked about tools, recommend: Canva, Trello/Notion, Meta Ads, Google Analytics.
    
    ${langInstruction}
  `;

  return ai.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction,
    },
  });
};

// Feature: Daily Insights (Gemini 2.5 Flash)
export const generateDailyInsights = async (niche: string | null, language: Language): Promise<{title: string, content: string}[]> => {
    const ai = getClient();
    const langInstruction = getLangInstruction(language);
    
    const prompt = `
        Generate 3 short, actionable "Daily Business Insights" or "Growth Hacks" for a Digital Entrepreneur in the niche: "${niche || 'Digital Entrepreneurship'}".
        
        Focus on:
        - Customer Acquisition (CAC)
        - Retention (LTV)
        - Productivity / Mental Models
        
        Tone: Professional, motivational, and data-driven.
        Return as JSON array with 'title' and 'content'.
        ${langInstruction}
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        content: { type: Type.STRING }
                    },
                    required: ['title', 'content']
                }
            }
        }
    });

    const text = response.text;
    if(!text) return [];
    return JSON.parse(text);
}


// Feature: Think more when needed (Gemini 3 Pro Preview)
export const generateIdentityReport = async (
  swipes: SwipeResult[],
  chatHistory: ChatMessage[],
  topArchetypes: Archetype[],
  refinedNiche: string | null,
  language: Language
): Promise<IdentityReport> => {
  const ai = getClient();

  const swipedAttributes = swipes.filter(s => s.direction === 'right').map(s => s.attribute).join(', ');
  const chatContext = chatHistory.map(m => `${m.role}: ${m.text}`).join('\n');
  const topArchNames = topArchetypes.map(a => a.name[language] || a.name['en']).join(', ');
  const langPrompt = getLangInstruction(language);

  const prompt = `
    Analyze the following user data to generate a "Path of Least Resistance" Identity Report.
    
    Target Niche (Already Refined): ${refinedNiche || "General"}
    User "Likes" (Attributes): ${swipedAttributes}
    Top Archetypes Matches: ${topArchNames}
    
    Chat Context (Interaction with potential persona):
    ${chatContext}
    
    Based on this, determine the best Niche (refine further if needed), Sub-Niche, Common Enemy, Avatar Profile, Voice Tone, and Experience Level.
    Provide a deep rationale explaining why this path has the least resistance for this specific user.

    ${langPrompt}
    Ensure all fields in the JSON are in the requested language.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 32768 }, // Max thinking budget for deep analysis
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          niche: { type: Type.STRING },
          subNiche: { type: Type.STRING },
          commonEnemy: { type: Type.STRING },
          avatarProfile: { type: Type.STRING },
          voiceTone: { type: Type.STRING },
          experienceLevel: { type: Type.STRING },
          archetypes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.NUMBER },
              }
            }
          },
          rationale: { type: Type.STRING },
        },
        required: ["niche", "subNiche", "commonEnemy", "avatarProfile", "voiceTone", "experienceLevel", "archetypes", "rationale"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from Gemini");
  
  return JSON.parse(text) as IdentityReport;
};

// --- STUDIO FLOW SERVICES ---

// Feature: LEGO Builder (Prompt Invisible) - Gemini 2.5 Flash
export const assembleContent = async (
  blocks: ContentBlock[],
  identity: IdentityReport,
  language: Language
): Promise<string> => {
  const ai = getClient();
  
  const blocksContent = blocks.map(b => `[${b.type}]: ${b.userInput}`).join('\n');
  const langInstruction = getLangInstruction(language);
  
  const prompt = `
    You are an expert Social Media Copywriter.
    
    Identity Profile:
    - Niche: ${identity.niche}
    - Avatar: ${identity.avatarProfile}
    - Tone: ${identity.voiceTone}
    - Common Enemy: ${identity.commonEnemy}
    
    Task: Assemble these raw thoughts into a cohesive, viral-style social media post.
    Maintain the user's defined tone. Structure it with line breaks for readability.
    
    Raw Blocks:
    ${blocksContent}
    
    ${langInstruction}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text || "";
};

// Feature: Viral Thermometer - Gemini 3 Pro
export const analyzeViralScore = async (
  content: string,
  identity: IdentityReport,
  language: Language
): Promise<ViralAnalysis> => {
  const ai = getClient();
  
  const langInstruction = getLangInstruction(language);

  const prompt = `
    Act as a rigorous Viral Content Editor.
    Analyze the following social media post for retention, psychology, and clarity.
    Target Audience: ${identity.avatarProfile}
    
    Content:
    "${content}"
    
    1. Score it from 0 to 100 based on: Hook strength, readability, emotional impact, and call to action.
    2. Provide 3 specific, actionable improvements (short bullet points).
    
    ${langInstruction}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          feedback: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["score", "feedback"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from Gemini");
  
  return JSON.parse(text) as ViralAnalysis;
};

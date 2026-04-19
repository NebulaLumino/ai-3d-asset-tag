import { NextRequest, NextResponse } from 'next/server';

let _client: any = null;
async function getClient() {
  if (!_client) {
    const { default: OpenAI } = await import('openai');
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: 'https://api.deepseek.com/v1' });
  }
  return _client;
}

export async function POST(req: NextRequest) {
  try {
    const { description, assetType, style } = await req.json();
    const client = await getClient();

    const prompt = `You are an expert 3D asset artist and game-ready asset specialist. Generate a comprehensive 3D model specification and tagging system for:

**Asset Description:** ${description || 'Custom 3D asset'}
**Asset Type:** ${assetType || 'Character'}
**Art Style:** ${style || 'Realistic'}

Provide a complete asset production package:

## 1. DETAILED 3D MODEL DESCRIPTION
Write a thorough visual and technical description including:
- Overall form and silhouette
- Surface detail and material properties
- Proportion and scale references
- Texture/map requirements
- Any rigging, animation, or simulation considerations

## 2. POLYCOUNT ESTIMATES
- Low-poly target (game-ready)
- Mid-poly (detail pass)
- High-poly (sculpt source)
- Texture resolution recommendations (diffuse, normal, roughness, metalness, etc.)

## 3. ASSET TAGS (20-30 tags)
Generate comprehensive tagging for:
- **Type tags:** ${assetType}, 3D model, game-ready, etc.
- **Style tags:** ${style}, PBR, etc.
- **Theme tags:** fantasy, sci-fi, historical, etc.
- **Technical tags:** rigged, animated, LODs, etc.
- **Usage tags:** Unity, Unreal, Blender, etc.
- **Content tags:** based on specific subject matter

## 4. SEARCH METADATA
Suggest metadata fields for asset library management:
- Category, Subcategory, Tags, Keywords
- Associated software/platform
- License type recommendation
- Version number suggestion

## 5. ASSET SHEET LAYOUT SUGGESTION
Describe how this asset would be presented in a portfolio/game asset sheet:
- Turntable view suggestions
- Texture atlas breakdown
- LOD visualization

Format tags in a clean, copy-pasteable comma-separated list plus organized categories.`;

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

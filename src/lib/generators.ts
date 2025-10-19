import { generateText, generateImage } from './openai';
import { EmotionalDNA, emotionalDNAToPrompt } from './emotional-dna';

export interface BrandIdentity {
  logo: {
    url: string;
    description: string;
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
  };
  moodBoard: string[]; // Array of image URLs
}

export interface MarketingCopy {
  brandName: string;
  tagline: string;
  productDescription: {
    short: string;
    medium: string;
    long: string;
  };
  socialMedia: {
    instagram: string;
    twitter: string;
    facebook: string;
  };
}

export interface ProductMockup {
  type: string; // 'tshirt' | 'mug' | 'poster' | 'candle'
  imageUrl: string;
  description: string;
}

/**
 * Generate brand identity from emotional DNA
 * OPTIMIZED: Logo and typography generation run in parallel
 */
export async function generateBrandIdentity(dna: EmotionalDNA): Promise<BrandIdentity> {
  const vibeDescription = emotionalDNAToPrompt(dna);

  // Generate logo and typography in parallel for faster execution
  const logoPrompt = `Design a minimalist, modern logo that embodies this vibe: ${vibeDescription}.
Clean, simple, memorable design. Professional quality. No text, just the symbol/icon.`;

  const typographyPrompt = `Based on this vibe: ${vibeDescription}, suggest the perfect Google Font pairing.
Return JSON with: { "headingFont": "Font Name", "bodyFont": "Font Name" }.
Choose fonts that match the ${dna.mood} mood and ${dna.era} era.`;

  // Run logo and typography generation in parallel
  const [logoImages, typographyResponse] = await Promise.all([
    generateImage(logoPrompt, {
      size: '1024x1024',
      n: 1,
    }),
    generateText(typographyPrompt, {
      temperature: 1, // GPT-5-mini only supports temperature=1
    }),
  ]);

  // Generate color scheme from emotional DNA
  const colors = {
    primary: dna.colors[0],
    secondary: dna.colors[1] || dna.colors[0],
    accent: dna.colors[2] || dna.colors[1],
    background: dna.energy > 70 ? '#ffffff' : '#0a0a0a',
    text: dna.energy > 70 ? '#0a0a0a' : '#ffffff',
  };

  // Parse typography with fallback
  let typography;
  try {
    typography = JSON.parse(typographyResponse);
  } catch {
    typography = {
      headingFont: 'Inter',
      bodyFont: 'Inter',
    };
  }

  return {
    logo: {
      url: logoImages?.[0]?.url || '',
      description: logoPrompt,
    },
    colors,
    typography,
    moodBoard: [], // Skip mood board to reduce generation time
  };
}

/**
 * Generate marketing copy from emotional DNA
 */
export async function generateMarketingCopy(dna: EmotionalDNA): Promise<MarketingCopy> {
  const vibeDescription = emotionalDNAToPrompt(dna);

  const copyPrompt = `Create compelling marketing copy for a brand with this vibe: ${vibeDescription}.

Generate:
1. A unique, memorable brand name (2-3 words max)
2. A catchy tagline (5-10 words)
3. Product descriptions:
   - Short (1 sentence, ~20 words)
   - Medium (2-3 sentences, ~50 words)
   - Long (1 paragraph, ~100 words)
4. Social media captions for Instagram, Twitter, and Facebook

The copy should match the ${dna.mood} mood, ${dna.era} era, and ${dna.energy > 70 ? 'high' : 'moderate'} energy level.

Return as valid JSON with this structure:
{
  "brandName": "...",
  "tagline": "...",
  "productDescription": {
    "short": "...",
    "medium": "...",
    "long": "..."
  },
  "socialMedia": {
    "instagram": "...",
    "twitter": "...",
    "facebook": "..."
  }
}`;

  const response = await generateText(copyPrompt, {
    temperature: 1, // GPT-5-mini only supports temperature=1
    maxCompletionTokens: 1000,
  });

  try {
    return JSON.parse(response);
  } catch {
    // Fallback if JSON parsing fails
    return {
      brandName: `${dna.keywords[0]} ${dna.keywords[1]}`.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      tagline: `Embrace the ${dna.mood} vibe`,
      productDescription: {
        short: `Experience the essence of ${dna.keywords.slice(0, 2).join(' and ')}.`,
        medium: `Discover a unique blend of ${dna.keywords.slice(0, 3).join(', ')}, crafted to capture the perfect ${dna.mood} atmosphere.`,
        long: `Our carefully curated collection embodies the spirit of ${dna.keywords.join(', ')}. Each piece is designed to transport you to a world of ${dna.mood} ${dna.era} aesthetics, creating an experience that resonates with your inner vibe.`,
      },
      socialMedia: {
        instagram: `✨ ${dna.keywords[0]} vibes only ✨ #${dna.mood} #${dna.era}aesthetic`,
        twitter: `Capturing the essence of ${dna.keywords.slice(0, 2).join(' & ')} 🌟`,
        facebook: `Discover our latest collection inspired by ${dna.mood} ${dna.era} aesthetics. Perfect for those who appreciate ${dna.keywords.slice(0, 3).join(', ')}.`,
      },
    };
  }
}

/**
 * Generate product mockups from emotional DNA
 * OPTIMIZED: Generates 4 products in parallel using Promise.allSettled for resilience
 */
export async function generateProductMockups(
  dna: EmotionalDNA,
  brandIdentity: BrandIdentity
): Promise<ProductMockup[]> {
  const vibeDescription = emotionalDNAToPrompt(dna);
  // Generate 4 diverse product types
  const products = ['t-shirt', 'mug', 'poster', 'tote-bag'];

  // Generate all product mockups in parallel for speed
  // Using Promise.allSettled to ensure one failure doesn't block others
  const mockupPromises = products.map(async (productType) => {
    const prompt = `Professional product photography of a premium ${productType} with this design aesthetic: ${vibeDescription}.
Colors: ${brandIdentity.colors.primary}, ${brandIdentity.colors.secondary}, ${brandIdentity.colors.accent}.
Clean, modern, high-quality product shot. Studio lighting. White or complementary background.`;

    const images = await generateImage(prompt, {
      size: '1024x1024',
      n: 1,
    });

    if (images?.[0]?.url) {
      return {
        type: productType,
        imageUrl: images[0].url,
        description: `${dna.mood} ${productType}`,
      };
    }
    throw new Error(`No image URL returned for ${productType}`);
  });

  // Use allSettled to handle failures gracefully
  const results = await Promise.allSettled(mockupPromises);

  // Extract successful mockups and log failures
  const mockups = results
    .filter((result): result is PromiseFulfilledResult<ProductMockup> => {
      if (result.status === 'rejected') {
        console.error('Product mockup generation failed:', result.reason);
        return false;
      }
      return true;
    })
    .map(result => result.value);

  return mockups;
}

/**
 * Generate website theme from emotional DNA
 */
export async function generateWebsiteTheme(
  dna: EmotionalDNA,
  brandIdentity: BrandIdentity,
  marketingCopy: MarketingCopy
): Promise<string> {
  const vibeDescription = emotionalDNAToPrompt(dna);

  const themePrompt = `Generate a complete, beautiful HTML page for a product landing page with this vibe: ${vibeDescription}

Brand Details:
- Name: ${marketingCopy.brandName}
- Tagline: ${marketingCopy.tagline}
- Colors: Primary ${brandIdentity.colors.primary}, Secondary ${brandIdentity.colors.secondary}, Accent ${brandIdentity.colors.accent}
- Fonts: Heading ${brandIdentity.typography.headingFont}, Body ${brandIdentity.typography.bodyFont}
- Description: ${marketingCopy.productDescription.medium}

Requirements:
- Modern, responsive design
- Use Tailwind CDN for styling
- Include: hero section, features, product showcase, CTA
- Match the ${dna.mood} mood and ${dna.era} aesthetic
- Use the specified color palette
- Include smooth animations

Return ONLY the complete HTML code, ready to render.`;

  const htmlCode = await generateText(themePrompt, {
    temperature: 1, // GPT-5-mini only supports temperature=1
    maxCompletionTokens: 2000,
  });

  return htmlCode;
}

/**
 * Generate everything at once - OPTIMIZED for parallel execution
 */
export async function generateCompleteVibe(dna: EmotionalDNA) {
  console.log('🎨 Starting parallel generation...');

  // Run brand identity and marketing copy in parallel (they don't depend on each other)
  const [brandIdentity, marketingCopy] = await Promise.all([
    generateBrandIdentity(dna),
    generateMarketingCopy(dna),
  ]);

  console.log('📦 Generating product mockups and website theme...');

  // Run product mockups and website theme in parallel
  const [productMockups, websiteTheme] = await Promise.all([
    generateProductMockups(dna, brandIdentity),
    generateWebsiteTheme(dna, brandIdentity, marketingCopy),
  ]);

  return {
    emotionalDna: dna,
    brandIdentity,
    marketingCopy,
    productMockups,
    websiteTheme,
  };
}

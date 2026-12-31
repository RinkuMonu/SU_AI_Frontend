export interface GeneratedContent {
  _id: string;
  userId?: string;
  businessId?: string;
  type: 'Instagram Post' | 'Instagram Caption' | 'Facebook Post' | 'LinkedIn Post' | 'Promotional Content' | 'Festival Post' | 'Product Advertisement' | 'Reel Script' | 'Ad Copy' | string;
  platform: 'Instagram' | 'Facebook' | 'LinkedIn' | 'YouTube' | string;
  language: string;
  tone: string;
  productId?: string;
  targetAudience?: string;
  topic?: string;
  callToAction?: string;
  additionalInstructions?: string;
  
  // Results
  title: string;
  caption: string;
  hashtags: string[];
  suggestions: string[];
  copy_variants?: Array<{ label: string; text: string }>;
  hook?: string;
  scenes?: Array<{
    scene_number?: number;
    duration_seconds?: number;
    visual?: string;
    voiceover?: string;
    on_screen_text?: string;
  }>;
  
  status: 'Draft' | 'Scheduled' | 'Published';
  scheduledAt?: string;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string;
  image_url?: string;
  media_url?: string;
  [key: string]: any;
}

export interface GenerateContentRequest {
  type: string;
  platform: string;
  language: string;
  tone: string;
  productId?: string;
  targetAudience?: string;
  topic?: string;
  callToAction?: string;
  additionalInstructions?: string;

  // Product-based content creation fields
  productName?: string;
  productDescription?: string;
  features?: string;
  price?: string | number;
  campaignObjective?: string;
  productImages?: string[];

  // Brand Kit properties
  use_brand_kit?: boolean;
  brand_kit_id?: string;
  brand_name?: string;
  brand_colors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };
  brand_font?: string;
  brand_tone?: string;
  logo_url?: string;
  include_logo?: boolean;
}

export interface GeneratePostRequest {
  product_id: string;
  product_ids?: string[];
  product_name?: string;
  category?: string;
  product_images?: string[];
  platform: string;
  objective: string;
  language: string;
  additional_instruction?: string;
  reference_images?: string[];

  // Brand Kit properties
  use_brand_kit?: boolean;
  brand_kit_id?: string;
  brand_name?: string;
  brand_colors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };
  brand_font?: string;
  brand_tone?: string;
  logo_url?: string;
  include_logo?: boolean;

  // Additional options & content type
  content_type?: string;
  aspect_ratio?: string;
  include_text_on_image?: boolean;
  include_offer?: boolean;
  offer_text?: string;
  generate_captions?: boolean;
  generate_hashtags?: boolean;
}

export interface GeneratedPost {
  id?: string;
  _id?: string;
  product_id: string;
  platform: string;
  objective: string;

  headline: string;
  caption: string;
  call_to_action: string;

  hashtags: string[];

  creative_direction?: string;
  detected_intent?: string;
  creative_brief?: {
    intent_type?: string;
    subject_kind?: string;
    category?: string;
    output_language?: string;
    user_provided?: Record<string, any>;
    ai_assumptions?: Record<string, any>;
    selling_or_value_points?: string[];
    color_palette?: string[];
    visual_medium?: string;
    lighting_and_mood?: string;
    composition_layout?: string;
    on_image_copy?: Record<string, any>;
    creative_direction_summary?: string;
  };
  quality_evaluation?: {
    evaluated?: boolean;
    score?: number;
    passed?: boolean;
    matches_user_intent?: boolean;
    text_legible?: boolean;
    verified_elements?: string[];
    missing_or_wrong_elements?: string[];
    visual_issues?: string[];
    retried?: boolean;
  };
  image_url?: string;
  media_url?: string;
}

'use client';

type FeatureKey =
    | 'ai-ads'
    | 'ai-avatar'
    | 'analytics'
    | 'brand-brain'
    | 'catalogue'
    | 'crm'
    | 'fashion-ai'
    | 'festival-engine'
    | 'indian-ai'
    | 'instagram-dm'
    | 'marketing-agent'
    | 'review-manager'
    | 'social-calendar'
    | 'uni-ai'
    | 'website-builder'
    | 'social-ai';


import { motion } from 'framer-motion';
import { Bot, MessageSquare, Target, LineChart, Sparkles, CheckCircle2 } from 'lucide-react';


type ContentCard = {
    title: string;
    description: string;
};

type FeatureContent = {
    eyebrow: string;
    title: string;
    description: string;
    benefits: ContentCard[];
    steps: ContentCard[];
    faqs: ContentCard[];
    dark?: boolean;
    workflowGradient?: string;
    accentLightTextClass?: string;
    workflowPillHoverClass?: string;
};

const featureContent: Record<FeatureKey, FeatureContent> = {
    'ai-ads': {
        eyebrow: 'Campaign playbook',
        title: 'Turn a product idea into a campaign that is ready to test.',
        description: 'Build a repeatable creative workflow that gives every campaign a clear audience, message, and next step.',
        benefits: [
            { title: 'Start with a clear brief', description: 'Bring your offer, audience, and campaign goal together before creating the first variation.' },
            { title: 'Create for every placement', description: 'Adapt the message and creative for the channels where your customers already spend time.' },
            { title: 'Learn from performance', description: 'Compare campaign variations and use the results to make the next round more focused.' },
        ],
        steps: [
            { title: 'Choose your objective', description: 'Set the outcome you want, from product discovery to a qualified enquiry.' },
            { title: 'Shape the creative', description: 'Generate campaign-ready copy and visual directions around your offer.' },
            { title: 'Launch and improve', description: 'Review results, keep the strongest variations, and iterate with purpose.' },
        ],
        faqs: [
            { title: 'Can I create more than one ad variation?', description: 'Yes. Explore different messages and creative directions so you can compare what resonates with your audience.' },
            { title: 'Can I tailor ads to different channels?', description: 'The campaign workflow is designed to help you prepare creative for the formats and placements you use.' },
            { title: 'Do I need an advertising team to get started?', description: 'No. Start with your product and campaign goal, then use the guided workflow to develop your first campaign.' },
        ],
        dark: true,
    },
    'ai-avatar': {
        eyebrow: 'Video studio guide',
        title: 'Make every video feel personal, polished, and on brand.',
        description: 'From a quick product explainer to a multilingual welcome, create presenter-led videos without organizing a shoot.',
        benefits: [
            { title: 'Give your message a face', description: 'Choose a presenter style that feels right for your brand, audience, and subject.' },
            { title: 'Keep production moving', description: 'Turn a finished script into a shareable video without coordinating cameras or schedules.' },
            { title: 'Reach more viewers', description: 'Prepare localized versions to make your message easier to understand across markets.' },
        ],
        steps: [
            { title: 'Pick a presenter', description: 'Select an available avatar or use a suitable custom presenter option.' },
            { title: 'Write your script', description: 'Add the words you want spoken and choose a language and delivery style.' },
            { title: 'Generate your video', description: 'Review the result, make refinements, and export the version you need.' },
        ],
        faqs: [
            { title: 'What can I use an avatar video for?', description: 'Create product explainers, onboarding messages, social videos, and other presenter-led content.' },
            { title: 'Can I make videos in different languages?', description: 'Yes. Prepare localized scripts and select from the language options available in the video studio.' },
            { title: 'Do I need video-editing experience?', description: 'No. The guided workflow takes you from presenter and script selection to a generated video.' },
        ],
        workflowGradient: 'linear-gradient(135deg, #1d4ed8, #2563eb 50%, #4f46e5)',
        accentLightTextClass: 'text-blue-600',
        workflowPillHoverClass: 'group-hover:text-blue-900',
    },
    analytics: {
        eyebrow: 'Your data, put to work',
        title: 'Move from scattered metrics to confident next steps.',
        description: 'Bring your most useful business signals into one place, then turn trends into decisions your team can act on.',
        benefits: [
            { title: 'See the full journey', description: 'Connect campaign activity with the traffic and customer actions that follow.' },
            { title: 'Spot changes sooner', description: 'Keep an eye on live trends so unusual movement does not get buried in a monthly report.' },
            { title: 'Plan with context', description: 'Use historical patterns and current performance to inform your next business priorities.' },
        ],
        steps: [
            { title: 'Connect your sources', description: 'Bring together the business and marketing data you want to understand.' },
            { title: 'Choose the questions', description: 'Focus your dashboards on the metrics that matter to your current goals.' },
            { title: 'Review and take action', description: 'Use the resulting view to identify opportunities and agree on what to do next.' },
        ],
        faqs: [
            { title: 'What can I track in analytics?', description: 'Use the dashboards to understand key business, marketing, traffic, and customer trends.' },
            { title: 'Can I use this to understand campaign performance?', description: 'Yes. Attribution views help connect marketing activity with the outcomes you want to measure.' },
            { title: 'Do I need an analyst to read the reports?', description: 'The dashboards are designed to make important patterns and performance indicators easier to review.' },
        ],
    },
    'brand-brain': {
        eyebrow: 'Central Neural Brand Architecture',
        title: 'An AI that remembers your Indian business, tone, products, and audience forever.',
        description: 'DhandaGrow AI Brand Brain™ acts as your digital co-founder. It stores your brand identity, tone of voice, product catalog, and pricing guardrails, radiating consistent context to AI Reels, Photoshoots, Social Bots, and Ads.',
        benefits: [
            { title: 'Zero Prompt Repetition', description: 'Never type “Use our brand colors and polite Hinglish tone” again. Brand Brain auto-injects brand parameters into every generation.' },
            { title: 'Cross-Tool Intelligence Sync', description: 'When you update your festive offer or logo in Brand Brain, it reflects immediately in AI Post Maker, Social CRM, and Photoshoots.' },
            { title: 'Strict Business Guardrails', description: 'Prevent AI hallucinations. Lock rules like “Never discount above 20%”, “Always mention BIS Hallmark”, or “Attach Razorpay UPI link”.' },
        ],
        steps: [
            { title: '1. Connect Website or Catalog', description: 'Input your store URL or upload your product catalog. Brand Brain automatically extracts colors, fonts, and brand tone in 10 seconds.' },
            { title: '2. Define Tone & Guardrails', description: 'Set your preferred language mix (Hinglish/Hindi/English), target buyer cities (Jaipur, Delhi, Mumbai), and payment preferences.' },
            { title: '3. Radiate to All AI Engines', description: 'Every reel, photoshoot, Social reply, and ad creative automatically respects your exact brand identity.' },
        ],
        faqs: [
            { title: 'How does Brand Brain differ from generic ChatGPT prompts?', description: 'Generic AI forgets your context every session. DhandaGrow Brand Brain uses a persistent vector memory database, ensuring every post, reel, and Social reply matches your brand flawlessly.' },
            { title: 'Can I set different tones for Social vs Instagram Reels?', description: 'Yes! Brand Brain lets you fine-tune channel-specific personas—e.g., highly polite and consultative on Social, while fast-paced and trendy on Instagram Reels.' },
            { title: 'Does Brand Brain work with Indian regional languages?', description: 'Yes. It natively supports Hindi, Hinglish, Marathi, Gujarati, Tamil, Telugu, and English, maintaining cultural greetings like “Namaste” and festival blessings.' },
        ],
    },
    catalogue: {
        eyebrow: 'AI Smart Inventory & Catalogue',
        title: 'From raw mobile photos to high-converting listings across Social, Instagram & Web.',
        description: 'DhandaGrow AI automates product photography, writes persuasive Hinglish descriptions, synchronizes live stock levels across every selling channel, and issues instant UPI checkout links.',
        benefits: [
            { title: 'Zero Studio Expenses with AI Photoshoots', description: 'Snap a photo on any mobile phone. The AI removes messy backgrounds and puts your sarees, jewellery, or products on virtual Indian models.' },
            { title: 'Real-Time Omnichannel Stock Lock', description: 'When an item sells on Social, stock decrements instantly on your Website and Instagram Shop, preventing embarrassing overselling.' },
            { title: 'Persuasive Multilingual Descriptions', description: 'Generate festival-ready product copy in Hinglish, Hindi, and English with auto-tagged sizes, care instructions, and SEO keywords.' },
        ],
        steps: [
            { title: '1. Snap & Upload Photo', description: 'Upload raw product snaps from your phone camera. No fancy studio or DSLR needed.' },
            { title: '2. AI Styling & Copy Generation', description: 'DhandaGrow AI enhances textures, generates model previews, and writes complete product descriptions with price and SKU.' },
            { title: '3. 1-Click Multi-Channel Publish', description: 'Broadcast product cards to Social Business catalogue, Instagram Shop, and your live web storefront with dynamic UPI QR checkout.' },
        ],
        faqs: [
            { title: 'Can I upload photos taken directly from my phone camera?', description: 'Yes! DhandaGrow AI is built specifically for smartphone photos. It automatically removes wrinkles, corrects studio lighting, and places products on professional backdrops.' },
            { title: 'How does multi-channel inventory sync work?', description: 'Your DhandaGrow Master Catalogue acts as the single source of truth. Any price change, discount, or stock update reflects in real-time across Social, Instagram, and Web.' },
            { title: 'Can customers buy directly via UPI from the catalogue?', description: 'Yes. Every catalogue card includes a 1-tap Razorpay and UPI checkout link that allows customers to pay immediately via Google Pay, PhonePe, or Paytm.' },
        ],
    },
    crm: {
        eyebrow: 'Autonomous AI Sales Pipeline',
        title: 'Qualify, follow up, and close leads across Social, Instagram, YouTube, Facebook, LinkedIn & Twitter.',
        description: 'Stop dropping high-intent buyers across fragmented channels. DhandaGrow AI automatically captures leads from YouTube, Facebook, LinkedIn, Twitter, Instagram & Social, evaluates purchasing probability with AI scoring, and schedules smart follow-up triggers.',
        benefits: [
            { title: 'AI Intent & Readiness Scoring', description: 'Our AI-powered engine scans inquiries from YouTube comments, DMs, and Social in Hinglish, Hindi, and English to instantly distinguish hot buyers from window shoppers.' },
            { title: 'Unified Omnichannel Inbox', description: 'Consolidate Social, Instagram DMs, Facebook Ads & Messenger, YouTube video inquiries, LinkedIn B2B forms, and Twitter DMs into a single Kanban sales board.' },
            { title: 'Zero-Effort Automated Follow-ups', description: 'Schedule intelligent 24h, 48h, and 7-day multi-channel follow-up nudges with personalized catalogue suggestions and coupon codes.' },
        ],
        steps: [
            { title: '1. Ingest Leads Instantly', description: 'Every DM, YouTube comment, LinkedIn form, Social message, Facebook ad click, and Twitter inquiry flows directly into your live master pipeline.' },
            { title: '2. AI Qualification & Scoring', description: 'UNI AI tags budget, urgency, and product interest, providing your sales team with a pre-written response and deal probability score.' },
            { title: '3. Close Deals via UPI & Catalogue', description: 'Send instant Razorpay or UPI payment links and product cards directly in chat, automatically marking won revenue.' },
        ],
        faqs: [
            { title: 'Can my sales team manage conversations together?', description: 'Yes. Shared inbox, automated lead routing, and role-based assignments ensure your top closers get the highest-value opportunities immediately.' },
            { title: 'Which channels are natively supported?', description: 'Social Business API, Instagram DMs & Stories, YouTube Video Comments & Shorts, Facebook Messenger & Lead Ads, LinkedIn B2B Forms & InMail, Twitter (X) DMs, and Website Webhooks.' },
            { title: 'How does the AI handle Indian languages & Hinglish?', description: 'The AI natively understands natural Hinglish (e.g., “Price kitna hai?”, “Bhaiya delivery kab tak hogi?”, “Discount milega kya?”) across all connected social channels.' },
        ],
    },
    'fashion-ai': {
        eyebrow: 'A modern fashion studio',
        title: 'Explore new product looks without slowing down your launch.',
        description: 'Create more ways to present a collection, test styling directions, and prepare product imagery for the storefront.',
        benefits: [
            { title: 'Show pieces on a model', description: 'Create model-led product imagery to help customers picture how a garment can be worn.' },
            { title: 'Explore more colorways', description: 'Preview product colors and styling directions before committing to a full shoot.' },
            { title: 'Keep the garment in focus', description: 'Prepare clean product imagery that gives shoppers a clearer view of the item.' },
        ],
        steps: [
            { title: 'Choose a product', description: 'Start with a suitable garment image and the product you want to showcase.' },
            { title: 'Set the visual direction', description: 'Select a model, styling, and scene that fit your collection.' },
            { title: 'Review and publish', description: 'Check the generated result and prepare the imagery for your product pages.' },
        ],
        faqs: [
            { title: 'What fashion content can I create?', description: 'Create model imagery, try-on concepts, product color variations, and clean catalogue visuals.' },
            { title: 'Can I explore different models and scenes?', description: 'Yes. Try different visual directions to find a presentation that suits your collection.' },
            { title: 'Do I need a studio shoot for every variation?', description: 'AI-assisted workflows help you explore additional concepts without organizing a separate shoot for each one.' },
        ],
    },
    'festival-engine': {
        eyebrow: 'Seasonal campaign planner',
        title: 'Be ready for the moments your customers are already planning around.',
        description: 'Move from a festival date to a timely, branded campaign with less last-minute scrambling.',
        benefits: [
            { title: 'Plan ahead with a calendar', description: 'Keep important occasions visible so your team can prepare offers and creative in advance.' },
            { title: 'Make every campaign yours', description: 'Adapt ready-to-use creative directions to fit your products and brand identity.' },
            { title: 'Reach customers directly', description: 'Share timely promotions through the channels your audience already uses.' },
        ],
        steps: [
            { title: 'Choose an occasion', description: 'Pick an upcoming festival or sale moment that matters to your audience.' },
            { title: 'Prepare the offer', description: 'Set your promotion and tailor the campaign creative to your brand.' },
            { title: 'Schedule and share', description: 'Get your message ready early and send it through the channels you use.' },
        ],
        faqs: [
            { title: 'Can I prepare campaigns before a festival?', description: 'Yes. Planning ahead helps you build and review the campaign before the occasion arrives.' },
            { title: 'Can I customize the templates?', description: 'Use the campaign templates as a starting point and adapt the creative to your offer and branding.' },
            { title: 'How can I share a campaign with customers?', description: 'Prepare campaign content for the channels available in your marketing workflow, including Social.' },
        ],
    },
    'indian-ai': {
        eyebrow: 'Speak naturally with every customer',
        title: 'Make every message sound like it belongs in the conversation.',
        description: 'Go beyond word-for-word translation with language and tone that feel more familiar to the people you serve.',
        benefits: [
            { title: 'Meet customers in their language', description: 'Create conversations for audiences who prefer regional languages or a mix of languages.' },
            { title: 'Keep the local tone', description: 'Use natural phrasing and familiar expressions instead of stiff, literal translations.' },
            { title: 'Support more conversations', description: 'Give your customer messaging workflows a multilingual foundation.' },
        ],
        steps: [
            { title: 'Understand your audience', description: 'Choose the languages and conversational style your customers use.' },
            { title: 'Shape your responses', description: 'Prepare helpful answers that reflect your business and local context.' },
            { title: 'Keep the conversation going', description: 'Use localized messaging to answer questions and guide customers to the next step.' },
        ],
        faqs: [
            { title: 'Is this just a translation tool?', description: 'It is designed for localized customer conversations, including natural Hinglish and regional language support.' },
            { title: 'Can I support multiple regional languages?', description: 'Yes. Use the available language options to prepare customer messaging for a broader audience.' },
            { title: 'Can it help with customer enquiries?', description: 'Multilingual messaging can support common customer questions and direct people toward the right next step.' },
        ],
    },
    'instagram-dm': {
        eyebrow: 'Instagram conversation flow',
        title: 'Turn a comment or message into a useful next step.',
        description: 'Respond to interest while it is fresh, qualify enquiries, and make it easy for a person to step in when needed.',
        benefits: [
            { title: 'Follow up on comments', description: 'Continue a public interaction in a direct conversation when a customer asks for more.' },
            { title: 'Understand buying intent', description: 'Ask helpful questions to learn what a customer needs before handing off the conversation.' },
            { title: 'Keep people in control', description: 'Make a human handoff part of the flow for nuanced questions and high-value opportunities.' },
        ],
        steps: [
            { title: 'Choose a conversation trigger', description: 'Decide which incoming message or comment should start a response.' },
            { title: 'Guide the customer', description: 'Share relevant information and ask the next useful question.' },
            { title: 'Route or convert', description: 'Pass the conversation to your team or direct the customer to a suitable next step.' },
        ],
        faqs: [
            { title: 'Can a comment start a private conversation?', description: 'Comment-to-DM workflows can help continue a public interaction in a direct message.' },
            { title: 'Can my team take over a conversation?', description: 'Yes. Human handoff lets a team member respond when a customer needs personal assistance.' },
            { title: 'Can the flow help customers make a purchase?', description: 'Use the conversation to answer questions and share the relevant purchase or payment next step.' },
        ],
    },
    'marketing-agent': {
        eyebrow: 'Your marketing workflow, connected',
        title: 'Give your marketing goals a plan and a path to execution.',
        description: 'Move from a business objective to coordinated content and actions with an AI partner that keeps the broader goal in view.',
        benefits: [
            { title: 'Start with your objective', description: 'Describe what you want to achieve so recommendations stay grounded in a real business goal.' },
            { title: 'Connect strategy to content', description: 'Turn a plan into practical creative tasks instead of leaving it as a document.' },
            { title: 'Keep work moving', description: 'Bring planning and execution closer together so it is easier to make progress.' },
        ],
        steps: [
            { title: 'Set the goal', description: 'Share the outcome, audience, and constraints that should guide the work.' },
            { title: 'Build the strategy', description: 'Turn the objective into a set of focused marketing actions.' },
            { title: 'Create and execute', description: 'Prepare the supporting content and move the chosen actions forward.' },
        ],
        faqs: [
            { title: 'What should I tell the marketing agent?', description: 'Start with your business objective, target audience, and any important campaign context.' },
            { title: 'Does it help with content creation?', description: 'Yes. The workflow connects marketing planning with practical content creation.' },
            { title: 'Can I review the plan before execution?', description: 'Use the proposed strategy as a working plan and review the actions before moving forward.' },
        ],
    },
    'review-manager': {
        eyebrow: 'Reputation, handled thoughtfully',
        title: 'Make it easier to hear customers and respond with care.',
        description: 'Bring review monitoring, timely replies, and reputation insights into a workflow your team can keep up with.',
        benefits: [
            { title: 'Respond with consistency', description: 'Use thoughtful reply guidance to keep your customer communication clear and professional.' },
            { title: 'Catch issues early', description: 'Notice negative feedback sooner and give your team a chance to address it constructively.' },
            { title: 'Understand recurring themes', description: 'Use sentiment and review trends to spot what customers value and where service can improve.' },
        ],
        steps: [
            { title: 'Bring reviews together', description: 'Create a working view of the feedback your business receives.' },
            { title: 'Prioritize a response', description: 'Identify urgent feedback and prepare a reply that fits the situation.' },
            { title: 'Learn from the patterns', description: 'Review recurring themes and share useful insights with your team.' },
        ],
        faqs: [
            { title: 'Can I manage more than one business location?', description: 'Location-aware workflows help teams keep track of feedback across multiple business locations.' },
            { title: 'Can replies be tailored to my business?', description: 'Use response guidance as a starting point, then review and personalize each reply before it is sent.' },
            { title: 'How does sentiment analysis help?', description: 'Sentiment insights can help you identify recurring customer concerns and prioritize follow-up.' },
        ],
    },
    'social-calendar': {
        eyebrow: 'Plan your next month of content',
        title: 'Make your social presence consistent without planning every post from scratch.',
        description: 'Turn your publishing goals into a practical calendar with suggested timing and a clearer view of what is coming next.',
        benefits: [
            { title: 'Keep a steady cadence', description: 'See your upcoming posts together and spot quiet gaps before they happen.' },
            { title: 'Find a better time to post', description: 'Use audience and channel context to guide when your content goes live.' },
            { title: 'Coordinate your channels', description: 'Keep a connected view of publishing plans across the platforms you use.' },
        ],
        steps: [
            { title: 'Set your publishing goals', description: 'Choose the platforms, themes, and frequency that fit your team.' },
            { title: 'Build the calendar', description: 'Create a balanced plan and place content into the dates that make sense.' },
            { title: 'Review and publish', description: 'Check what is scheduled, make adjustments, and keep your plan current.' },
        ],
        faqs: [
            { title: 'Can I plan content for multiple platforms?', description: 'Yes. The calendar is designed to give you a coordinated view of your social channels.' },
            { title: 'How do suggested post times help?', description: 'Timing suggestions provide a starting point for scheduling content when your audience may be more active.' },
            { title: 'Can I adjust a generated plan?', description: 'Yes. Treat the proposed calendar as a draft and refine it to match your campaign and publishing priorities.' },
        ],
    },
    'uni-ai': {
        eyebrow: 'Autonomous AI Co-Founder',
        title: 'Speak in Hinglish. Watch UNI execute campaigns, sales, and analytics autonomously.',
        description: 'UNI AI isn’t just a chatbot—it is the central intelligence director of DhandaGrow AI. Give a single voice note or chat prompt, and UNI commands your AI Reel Studio, Photoshoots, Social CRM, and Web Store simultaneously.',
        benefits: [
            { title: 'Natural Hinglish Voice & Text Commands', description: 'Talk to UNI like a business partner. It natively understands Indian business terms, festival timelines, and local bargaining nuances.' },
            { title: 'Multi-Agent Tool Orchestration', description: 'One instruction triggers simultaneous workflows: generating 9:16 reels, launching Meta ads, and notifying sales reps.' },
            { title: 'Proactive Morning Business Briefs', description: 'UNI monitors your store 24/7. Get Social voice notes summarizing daily sales, top products, and lead recovery suggestions.' },
        ],
        steps: [
            { title: '1. Give a Voice or Chat Goal', description: 'Speak or type: “UNI, start Diwali festive campaign with 20% discount on silk sarees and silver coins”.' },
            { title: '2. Autonomous Multi-Tool Execution', description: 'UNI scripts reels, updates catalog prices, prepares Social broadcasts, and syncs CRM pipelines in seconds.' },
            { title: '3. Track Revenue & Celebrate', description: 'Review real-time conversion rates, won UPI orders, and automated customer follow-ups on your unified cockpit.' },
        ],
        faqs: [
            { title: 'How does UNI AI differ from ChatGPT?', description: 'ChatGPT only gives text suggestions that you must execute manually. UNI AI is connected to your actual tools—it directly generates the video, updates your website, and sends the Social messages.' },
            { title: 'Can I command UNI AI in Hindi or Hinglish?', description: 'Yes! UNI AI is trained specifically for Indian entrepreneurs and speaks fluent Hinglish, Hindi, and English.' },
            { title: 'Can UNI AI track real sales revenue and UPI payments?', description: 'Yes. UNI AI monitors your Leads CRM and Razorpay/UPI gateway, tracking which reels and broadcasts produced actual paid orders.' },
        ],
    },
    'website-builder': {
        eyebrow: 'A site that is ready to grow',
        title: 'Build a useful business website without starting from a blank page.',
        description: 'Bring your offer, services, and local presence together in a website workflow designed to help you get online.',
        benefits: [
            { title: 'Start with your business', description: 'Use your goals and business details to shape a site that feels relevant from the first draft.' },
            { title: 'Help customers find you', description: 'Build key local information and search-friendly details into your online presence.' },
            { title: 'Make the next step clear', description: 'Give visitors useful ways to contact you, ask a question, or become a lead.' },
        ],
        steps: [
            { title: 'Tell us about your business', description: 'Share your services, audience, location, and the purpose of your website.' },
            { title: 'Shape your site', description: 'Review the generated pages and refine the content and details to match your needs.' },
            { title: 'Publish and improve', description: 'Launch your site and keep essential business information up to date.' },
        ],
        faqs: [
            { title: 'Do I need to know how to code?', description: 'No. The guided builder helps you create and refine a site without writing code.' },
            { title: 'Will my website work on mobile?', description: 'The site-building workflow is designed to create responsive pages for visitors on mobile devices.' },
            { title: 'Can customers contact me from my site?', description: 'Add lead-capture options so visitors have a clear way to get in touch.' },
        ],
    },
    'social-ai': {
        eyebrow: 'More helpful Social conversations',
        title: 'Turn your business chat into a smoother path from question to order.',
        description: 'Help customers discover products, get answers, and choose what to do next without leaving the conversation.',
        benefits: [
            { title: 'Make products easy to browse', description: 'Bring catalogue details into the chat so customers can explore what you offer.' },
            { title: 'Reduce checkout friction', description: 'Share payment options in the conversation when a customer is ready to buy.' },
            { title: 'Speak your customers’ language', description: 'Support natural, localized conversations that feel comfortable to your audience.' },
        ],
        steps: [
            { title: 'Welcome the customer', description: 'Understand what they are looking for and guide them to a useful starting point.' },
            { title: 'Answer and recommend', description: 'Share relevant product details and respond to common questions in the chat.' },
            { title: 'Help them take action', description: 'Offer the next step, from a payment option to a conversation with your team.' },
        ],
        faqs: [
            { title: 'Can customers browse products in Social?', description: 'Catalogue integration helps customers discover your products within the chat experience.' },
            { title: 'Can I accept payments through the conversation?', description: 'Share supported payment options, including available UPI or card payment links, when customers are ready.' },
            { title: 'Can the assistant support different languages?', description: 'Use multilingual support options to make customer conversations more accessible.' },
        ],
    },
};

export function FeatureExpansionSections({
    feature,
    hideFaqs = false,
}: {
    feature: FeatureKey;
    hideFaqs?: boolean;
}) {
    const content = featureContent[feature];
    const isDark = Boolean(content.dark);
    const sectionClass = isDark ? 'bg-slate-950 text-white' : 'bg-white dark:bg-background text-slate-900 dark:text-white';
    const mutedTextClass = isDark ? 'text-slate-300' : 'text-slate-600';

    const commandCenterSteps = [
        { icon: Target, label: 'Step 01 • Objective', value: content.steps[0]?.title ?? 'Set the goal', state: 'Defined' },
        { icon: Sparkles, label: 'Step 02 • Strategy', value: content.steps[1]?.title ?? 'Build the plan', state: 'Ready to review' },
        { icon: MessageSquare, label: 'Step 03 • Execution', value: content.steps[2]?.title ?? 'Publish & sync', state: 'Scheduled' },
        { icon: LineChart, label: 'Step 04 • Outcome', value: content.benefits[0]?.title ?? 'Track performance', state: 'Next step' },
    ];

    return (
        <>
            <motion.section
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={`py-10 sm:py-14 overflow-x-clip ${isDark ? 'bg-[#070b14] text-white' : 'bg-slate-50 text-slate-900 border-y border-slate-200/80'}`}
            >
                <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.45 }}
                        className="mx-auto mb-8 max-w-3xl text-center"
                    >
                        <span className={`mb-3 inline-block text-xs font-medium uppercase tracking-[0.18em] sm:text-sm ${isDark ? 'text-indigo-300' : (content.accentLightTextClass ?? 'text-indigo-600')}`}>
                            {content.eyebrow}
                        </span>
                        <h2 className="text-2xl min-[375px]:text-[26px] font-normal tracking-tight leading-tight sm:text-3xl md:text-4xl lg:text-[38px] xl:text-[44px] 2xl:text-5xl dark:text-white">
                            Keep the plan, content, and next steps connected.
                        </h2>
                        <p className={`mx-auto mt-4 max-w-2xl text-xs sm:text-sm md:text-base lg:text-[17px] leading-relaxed sm:leading-7 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                            {content.description}
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr]">
                        <motion.div
                            initial={{ opacity: 0, x: -24 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{ duration: 0.5 }}
                            className={`min-w-0 overflow-hidden rounded-3xl border p-5 sm:p-8 ${isDark ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-white shadow-sm'}`}
                        >
                            <div className={`mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-5 ${isDark ? 'border-white/10' : 'border-slate-100'}`}>
                                <div className="min-w-0">
                                    <p className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Active workflow</p>
                                    <h3 className={`mt-1 text-lg sm:text-xl font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{content.benefits[0]?.title ?? 'Connected Campaign'}</h3>
                                </div>
                                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shrink-0 ${isDark ? 'bg-emerald-400/10 text-emerald-300' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                                    On track
                                </span>
                            </div>
                            <div className="space-y-3">
                                {commandCenterSteps.map(({ icon: Icon, label, value, state }, index) => (
                                    <motion.div
                                        key={label}
                                        initial={{ opacity: 0, x: -14 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true, amount: 0.15 }}
                                        transition={{ duration: 0.38, delay: index * 0.08 }}
                                        whileHover={{ x: 6 }}
                                        className={`flex items-center gap-3 sm:gap-4 rounded-2xl border p-3.5 sm:p-4 transition-all duration-300 group cursor-pointer ${isDark
                                            ? 'border-white/10 bg-slate-950/70 hover:bg-slate-900/90 hover:border-indigo-400/40 hover:shadow-lg hover:shadow-indigo-500/10'
                                            : 'border-slate-200/80 bg-slate-50/70 hover:bg-white hover:border-indigo-300 hover:shadow-md'
                                            }`}
                                    >
                                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all duration-300 group-hover:scale-110 ${isDark
                                            ? 'bg-indigo-400/10 text-indigo-300 border-indigo-400/20 group-hover:bg-indigo-500/20 group-hover:text-indigo-200'
                                            : 'bg-indigo-50 text-indigo-600 border-indigo-200/80 group-hover:bg-indigo-100'
                                            }`}>
                                            <Icon className="h-5 w-5" />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs transition-colors text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-300">{label}</p>
                                            <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">{value}</p>
                                        </div>
                                        <span className={`hidden text-right text-xs font-medium sm:block ${index < 2 ? (isDark ? 'text-emerald-300' : 'text-emerald-600') : (isDark ? 'text-slate-400' : 'text-slate-500')}`}>{state}</span>
                                        <CheckCircle2 className={`h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-110 ${index < 2 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-slate-600' : 'text-slate-300')}`} />
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>

                        <motion.aside
                            initial={{ opacity: 0, x: 24 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{ duration: 0.5, delay: 0.12 }}
                            whileHover={{ y: -4 }}
                            className={`min-w-0 overflow-hidden flex flex-col justify-between rounded-3xl border p-6 sm:p-8 transition-all duration-300 group cursor-pointer ${isDark
                            ? 'border-indigo-300/20 hover:border-indigo-400/40 bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-slate-950 hover:shadow-[0_15px_35px_rgba(99,102,241,0.2)]'
                            : 'border-indigo-200 dark:border-white/15 hover:border-indigo-300 bg-gradient-to-br from-indigo-50 via-white to-orange-50/40 dark:from-[#2c1854] dark:via-[#221242] dark:to-[#180d2e] shadow-sm hover:shadow-xl'
                            }`}>
                            <div>
                                <span className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border ${isDark
                                    ? 'border-indigo-300/20 bg-indigo-300/10 text-indigo-200'
                                    : 'border-indigo-200 dark:border-indigo-400/30 bg-indigo-100/70 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-200'
                                    }`}>
                                    <Bot className="h-6 w-6 animate-pulse" />
                                </span>
                                <p className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-indigo-200' : 'text-indigo-600 dark:text-indigo-300'}`}>Agent insight</p>
                                <h3 className={`mt-3 text-xl sm:text-2xl font-medium leading-snug ${isDark ? 'text-white' : 'text-slate-900 dark:text-white'}`}>Make the next action clear to your team.</h3>
                                <p className={`mt-4 text-sm sm:text-base leading-7 ${isDark ? 'text-slate-300' : 'text-slate-600 dark:text-slate-200'}`}>
                                    Keep each task connected to the campaign goal, so it is easier to review what is ready and what needs attention.
                                </p>
                            </div>
                            <div className={`mt-8 flex items-center gap-3 rounded-2xl border p-4 ${isDark ? 'border-white/10 bg-black/20' : 'border-slate-200 dark:border-white/10 bg-white dark:bg-black/30'}`}>
                                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${isDark ? 'bg-emerald-400/10 text-emerald-300' : 'bg-emerald-50 dark:bg-emerald-400/15 text-emerald-600 dark:text-emerald-300'}`}>
                                    <CheckCircle2 className="h-5 w-5" />
                                </span>
                                <div>
                                    <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900 dark:text-white'}`}>Plan ready for review</p>
                                    <p className={`mt-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500 dark:text-slate-300'}`}>You stay in control of what goes live.</p>
                                </div>
                            </div>
                        </motion.aside>
                    </div>
                </div>
            </motion.section>

            <motion.section
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={`py-10 sm:py-14 relative overflow-hidden ${sectionClass}`}
            >
                {content.dark && (
                    <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[720px] h-[240px] bg-gradient-to-r from-indigo-600/12 via-purple-600/10 to-cyan-600/10 blur-[120px] rounded-full pointer-events-none" />
                )}
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.45 }}
                        className="mx-auto mb-10 max-w-3xl text-center"
                    >
                        <p className={`mb-3 text-xs sm:text-sm font-medium uppercase tracking-[0.18em] ${content.dark ? 'text-violet-300' : (content.accentLightTextClass ?? 'text-violet-700')}`}>
                            {content.eyebrow}
                        </p>
                        <h2 className="text-2xl min-[375px]:text-[26px] font-normal tracking-tight leading-tight sm:text-3xl md:text-4xl lg:text-[40px] dark:text-white">{content.title}</h2>
                        <p className={`mt-4 text-sm leading-relaxed sm:text-base sm:leading-7 font-normal ${mutedTextClass}`}>{content.description}</p>
                    </motion.div>
                    <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {content.benefits.map((benefit, index) => {
                            const cardThemes = [
                                {
                                    topBar: 'from-blue-400 via-indigo-500 to-violet-500',
                                    glow: content.dark ? 'bg-indigo-500/25' : 'bg-indigo-200/50',
                                    borderHover: content.dark ? 'hover:border-indigo-400/50 hover:shadow-indigo-500/15' : 'hover:border-indigo-300 hover:shadow-indigo-500/10',
                                    numBox: content.dark
                                        ? 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30 group-hover:bg-gradient-to-br group-hover:from-blue-500 group-hover:to-indigo-600 group-hover:text-white group-hover:border-transparent'
                                        : 'bg-indigo-100 text-indigo-700 border-indigo-200 group-hover:bg-indigo-600 group-hover:text-white',
                                    pill: content.dark
                                        ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25'
                                        : 'bg-indigo-50 text-indigo-700 border-indigo-200',
                                    titleHover: content.dark ? 'group-hover:text-indigo-300' : 'group-hover:text-indigo-600',
                                    dot: 'bg-indigo-400',
                                },
                                {
                                    topBar: 'from-fuchsia-400 via-purple-500 to-pink-500',
                                    glow: content.dark ? 'bg-purple-500/25' : 'bg-purple-200/50',
                                    borderHover: content.dark ? 'hover:border-purple-400/50 hover:shadow-purple-500/15' : 'hover:border-purple-300 hover:shadow-purple-500/10',
                                    numBox: content.dark
                                        ? 'bg-purple-500/15 text-purple-300 border-purple-400/30 group-hover:bg-gradient-to-br group-hover:from-purple-500 group-hover:to-pink-600 group-hover:text-white group-hover:border-transparent'
                                        : 'bg-purple-100 text-purple-700 border-purple-200 group-hover:bg-purple-600 group-hover:text-white',
                                    pill: content.dark
                                        ? 'bg-purple-500/10 text-purple-300 border-purple-500/25'
                                        : 'bg-purple-50 text-purple-700 border-purple-200',
                                    titleHover: content.dark ? 'group-hover:text-purple-300' : 'group-hover:text-purple-600',
                                    dot: 'bg-purple-400',
                                },
                                {
                                    topBar: 'from-cyan-400 via-teal-500 to-emerald-500',
                                    glow: content.dark ? 'bg-emerald-500/25' : 'bg-emerald-200/50',
                                    borderHover: content.dark ? 'hover:border-emerald-400/50 hover:shadow-emerald-500/15' : 'hover:border-emerald-300 hover:shadow-emerald-500/10',
                                    numBox: content.dark
                                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30 group-hover:bg-gradient-to-br group-hover:from-teal-500 group-hover:to-emerald-600 group-hover:text-white group-hover:border-transparent'
                                        : 'bg-emerald-100 text-emerald-700 border-emerald-200 group-hover:bg-emerald-600 group-hover:text-white',
                                    pill: content.dark
                                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                                        : 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    titleHover: content.dark ? 'group-hover:text-emerald-300' : 'group-hover:text-emerald-600',
                                    dot: 'bg-emerald-400',
                                },
                            ];
                            const theme = cardThemes[index % cardThemes.length];

                            return (
                                <motion.article
                                    key={benefit.title}
                                    initial={{ opacity: 0, y: 24 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.45, delay: index * 0.1 }}
                                    whileHover={{ y: -8 }}
                                    className={`group relative overflow-hidden flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:p-7 border transition-all duration-300 ease-out cursor-pointer hover:shadow-2xl ${
                                        index === 2 ? 'md:col-span-2 lg:col-span-1' : ''
                                    } ${content.dark
                                        ? `border-slate-800/90 bg-gradient-to-br from-[#161c30] via-[#101625] to-[#0b0f1b] ${theme.borderHover}`
                                        : `border-slate-200 dark:border-white/15 bg-gradient-to-br from-white via-slate-50/70 to-white dark:from-[#2c1854] dark:via-[#221242] dark:to-[#180d2e] shadow-sm ${theme.borderHover}`
                                        }`}
                                >
                                    {/* Top glowing accent hairline */}
                                    <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${theme.topBar} opacity-65 group-hover:opacity-100 transition-opacity duration-300`} />

                                    {/* Soft corner radial glow */}
                                    <div className={`absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl opacity-35 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none ${theme.glow}`} />

                                    <div className="relative z-10">
                                        <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
                                            <span className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-medium border shadow-sm group-hover:scale-110 transition-all duration-300 ${theme.numBox}`}>
                                                0{index + 1}
                                            </span>
                                            <span className={`text-[10px] font-medium uppercase tracking-wider px-3 py-1 rounded-full border whitespace-nowrap shrink-0 transition-colors ${theme.pill}`}>
                                                Core Benefit
                                            </span>
                                        </div>
                                        <h3 className={`text-lg sm:text-xl font-medium transition-colors duration-300 ${content.dark ? `text-white ${theme.titleHover}` : `text-slate-900 dark:text-white ${theme.titleHover}`
                                            }`}>
                                            {benefit.title}
                                        </h3>
                                        <p className={`mt-3 leading-relaxed text-sm font-normal ${mutedTextClass}`}>{benefit.description}</p>
                                    </div>

                                    <div className={`relative z-10 mt-6 pt-4 border-t flex items-center justify-between text-xs font-medium ${content.dark ? 'border-white/10 text-slate-400 group-hover:text-slate-200' : 'border-slate-100 dark:border-white/10 text-slate-500 dark:text-slate-300 group-hover:text-slate-800 dark:group-hover:text-white'
                                        }`}>
                                        <span className="flex items-center gap-2">
                                            <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
                                            <span>Built-in advantage</span>
                                        </span>
                                        <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
                                    </div>
                                </motion.article>
                            );
                        })}
                    </div>
                </div>
            </motion.section>

            <motion.section
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="py-10 text-white sm:py-14"
                style={{
                    backgroundImage: content.workflowGradient ?? 'linear-gradient(to right, #fc9a5d, #f0449b, #be32ff, #7d36fa)',
                }}
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.45 }}
                        className="mx-auto mb-8 max-w-2xl text-center"
                    >
                        <p className="mb-3 text-xs sm:text-sm font-medium uppercase tracking-[0.18em] text-white/90">
                            A simple workflow
                        </p>
                        <h2 className="text-2xl min-[375px]:text-[26px] font-normal tracking-tight leading-tight sm:text-3xl md:text-4xl lg:text-[40px] dark:text-white">From first step to finished work.</h2>
                    </motion.div>
                    <ol className="grid gap-5 md:grid-cols-3">
                        {content.steps.map((step, index) => (
                            <motion.li
                                key={step.title}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{ duration: 0.45, delay: index * 0.1 }}
                                whileHover={{ y: -8 }}
                                className="group relative rounded-3xl p-6 sm:p-8 backdrop-blur-xl bg-white/10 dark:bg-slate-900/75 hover:bg-white/20 dark:hover:bg-slate-900/95 border border-white/20 dark:border-white/15 hover:border-white/50 dark:hover:border-purple-400/60 shadow-lg hover:shadow-[0_20px_45px_rgba(0,0,0,0.3)] dark:hover:shadow-[0_20px_50px_rgba(168,85,247,0.25)] transition-all duration-300 ease-out cursor-pointer overflow-hidden"
                            >
                                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-400 via-pink-500 to-orange-400 opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                                <div className="absolute -top-12 -right-12 w-28 h-28 bg-white/10 rounded-full blur-2xl pointer-events-none group-hover:scale-150 transition-transform duration-500" />
                                <div className="flex items-center justify-between mb-5">
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium uppercase tracking-widest bg-white/20 border border-white/30 text-white shadow-xs group-hover:bg-white ${content.workflowPillHoverClass ?? 'group-hover:text-purple-900'} group-hover:scale-105 transition-all duration-300`}>
                                        STEP 0{index + 1}
                                    </span>
                                    <span className="text-white/50 group-hover:text-white/90 text-xs font-mono font-medium transition-colors">
                                        Phase {index + 1}
                                    </span>
                                </div>
                                <h3 className="text-lg sm:text-xl font-medium text-white tracking-tight group-hover:translate-x-1 transition-transform duration-300">
                                    {step.title}
                                </h3>
                                <p className="mt-2.5 leading-relaxed text-white/90 text-[13px] sm:text-sm font-medium">
                                    {step.description}
                                </p>
                                <div className="mt-5 flex items-center gap-2 text-white/70 group-hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors">
                                    <span>Explore Phase</span>
                                    <span className="group-hover:translate-x-1.5 transition-transform duration-300">→</span>
                                </div>
                            </motion.li>
                        ))}
                    </ol>
                </div>
            </motion.section>

            {!hideFaqs && (
                <motion.section
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="py-10 sm:py-14 bg-slate-50 dark:bg-background text-slate-900 dark:text-white"
                >
                    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.45 }}
                            className="mb-6 text-center"
                        >
                            <p className={`mb-3 text-xs sm:text-sm font-medium uppercase tracking-[0.18em] ${content.dark ? 'text-violet-300' : (content.accentLightTextClass ?? 'text-violet-700')} dark:text-violet-300`}>
                                Frequently asked questions
                            </p>
                            <h2 className="text-2xl min-[375px]:text-[26px] font-normal tracking-tight leading-tight sm:text-3xl md:text-4xl lg:text-[40px] dark:text-white">A few helpful details.</h2>
                        </motion.div>
                        <div className="space-y-3">
                            {content.faqs.map((faq, index) => (
                                <motion.details
                                    key={faq.title}
                                    initial={{ opacity: 0, y: 16 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.38, delay: index * 0.08 }}
                                    className="rounded-2xl p-5 sm:p-6 transition-all duration-300 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-900/90 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:shadow-md text-slate-900 dark:text-white"
                                >
                                    <summary className="cursor-pointer pr-6 sm:pr-8 text-base sm:text-lg font-medium hover:text-indigo-500 transition-colors">
                                        {faq.title}
                                    </summary>
                                    <p className={`mt-2.5 text-[13px] sm:text-sm leading-relaxed ${mutedTextClass}`}>{faq.description}</p>
                                </motion.details>
                            ))}
                        </div>
                    </div>
                </motion.section>
            )}
        </>
    );
}

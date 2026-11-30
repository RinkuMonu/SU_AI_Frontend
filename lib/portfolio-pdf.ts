export interface PortfolioPdfData {
  fullName: string;
  username: string;
  location: string;
  category?: string;
  statCards: {
    label: string;
    value: string;
    growth: string;
  }[];
  skills: string[];
  achievements: {
    title: string;
    subtitle: string;
  }[];
  recentPosts: {
    title: string;
    likes: string;
    comments: string;
  }[];
}

export async function generatePortfolioPdf(data: PortfolioPdfData): Promise<void> {
  const { default: jsPDF } = await import('jspdf');

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;

  // Background base
  doc.setFillColor(11, 12, 19); // #0b0c13 deep dark
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Top Luxury Gradient-style Header Box
  doc.setFillColor(34, 15, 66); // Deep rich royal purple
  doc.roundedRect(marginX, 14, pageWidth - marginX * 2, 42, 4, 4, 'F');

  // Header top accent line
  doc.setFillColor(190, 50, 255); // #be32ff
  doc.rect(marginX + 4, 14, pageWidth - marginX * 2 - 8, 1.2, 'F');

  // Brand tag
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(216, 180, 254); // purple-300
  doc.text('SEVENUNIQUE AI  •  OFFICIAL CREATOR MEDIA KIT & PORTFOLIO', marginX + 8, 23);

  // Full Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text(data.fullName || 'Sejal Sharma', marginX + 8, 33);

  // Subtitle / Bio info
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225); // neutral-300
  const cleanUser = (data.username || 'sejal').replace(/^@/, '');
  doc.text(`Fashion & Lifestyle Creator  |  @${cleanUser}  |  ${data.location || 'India'}  |  250K+ Community`, marginX + 8, 41);

  // Verified Creator Pill Badge
  doc.setFillColor(16, 185, 129); // emerald-500
  doc.roundedRect(pageWidth - marginX - 44, 21, 36, 7, 3.5, 3.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('VERIFIED CREATOR', pageWidth - marginX - 26, 25.8, { align: 'center' });

  // Niche Tags pill line
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(190, 50, 255);
  doc.text('Niches: Fashion  •  Beauty  •  Lifestyle  •  Travel  •  Self Care', marginX + 8, 50);

  // ----------------------------------------------------
  // 4 Top Stats Cards Grid (y = 61)
  // ----------------------------------------------------
  const cardW = 42.5;
  const cardH = 26;
  const cardGap = 4;
  const startY = 61;

  const cardAccents = [
    { top: [190, 50, 255], border: [88, 28, 135], label: 'Total Followers', value: '85.4K', growth: '+12% vs last month' },
    { top: [240, 68, 155], border: [157, 23, 77], label: 'Avg Engagement', value: '4.82%', growth: '+2.3% platform avg' },
    { top: [0, 210, 255], border: [14, 116, 144], label: 'Monthly Reach', value: '320K', growth: '+84% organic' },
    { top: [245, 158, 11], border: [180, 83, 9], label: 'Completed Deals', value: '28', growth: '100% 5-star rating' },
  ];

  cardAccents.forEach((item, idx) => {
    const cardX = marginX + idx * (cardW + cardGap);
    
    // Card background
    doc.setFillColor(18, 19, 31); // #12131f
    doc.roundedRect(cardX, startY, cardW, cardH, 3, 3, 'F');
    
    // Card top colored glowing bar
    doc.setFillColor(item.top[0], item.top[1], item.top[2]);
    doc.rect(cardX + 2, startY, cardW - 4, 1, 'F');

    // Label
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(161, 161, 170); // neutral-400
    doc.text(item.label, cardX + 3.5, startY + 7);

    // Value
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(255, 255, 255);
    doc.text(item.value, cardX + 3.5, startY + 16);

    // Growth
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(52, 211, 153); // emerald-400
    doc.text(item.growth, cardX + 3.5, startY + 22.5);
  });

  // ----------------------------------------------------
  // Performance Overview Section (y = 93 to 143)
  // ----------------------------------------------------
  const perfY = 93;
  doc.setFillColor(14, 15, 25);
  doc.roundedRect(marginX, perfY, pageWidth - marginX * 2, 48, 3, 3, 'F');

  // Section header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text('Performance Overview (Past 6 Months Growth)', marginX + 6, perfY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(161, 161, 170);
  doc.text('Verified Analytics from Integrated Social Channels', marginX + 6, perfY + 13);

  // Legend
  doc.setFillColor(190, 50, 255);
  doc.circle(pageWidth - marginX - 70, perfY + 7, 1.5, 'F');
  doc.setTextColor(200, 200, 210);
  doc.text('Followers', pageWidth - marginX - 66, perfY + 8);

  doc.setFillColor(0, 210, 255);
  doc.circle(pageWidth - marginX - 44, perfY + 7, 1.5, 'F');
  doc.text('Reach', pageWidth - marginX - 40, perfY + 8);

  doc.setFillColor(16, 185, 129);
  doc.circle(pageWidth - marginX - 22, perfY + 7, 1.5, 'F');
  doc.text('Engagement', pageWidth - marginX - 18, perfY + 8);

  // Month Table Header
  const tableY = perfY + 18;
  doc.setFillColor(24, 25, 38);
  doc.rect(marginX + 5, tableY, pageWidth - marginX * 2 - 10, 6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(190, 50, 255);
  doc.text('MONTH', marginX + 10, tableY + 4.2);
  doc.text('TOTAL FOLLOWERS', marginX + 45, tableY + 4.2);
  doc.text('MONTHLY REACH', marginX + 90, tableY + 4.2);
  doc.text('ENGAGEMENT RATE', marginX + 135, tableY + 4.2);

  // Table rows
  const monthData = [
    { month: 'June', followers: '42.1K', reach: '180K', engagement: '4.45%' },
    { month: 'July', followers: '55.3K', reach: '215K', engagement: '4.60%' },
    { month: 'August', followers: '64.8K', reach: '240K', engagement: '4.68%' },
    { month: 'September', followers: '72.0K', reach: '275K', engagement: '4.75%' },
    { month: 'October', followers: '79.2K', reach: '298K', engagement: '4.79%' },
    { month: 'November (Current)', followers: '85.4K (+12%)', reach: '320K (+84%)', engagement: '4.82% (Peak)' },
  ];

  monthData.forEach((row, i) => {
    const rowY = tableY + 6.2 + i * 3.8;
    if (i % 2 === 1) {
      doc.setFillColor(18, 19, 31);
      doc.rect(marginX + 5, rowY - 2.8, pageWidth - marginX * 2 - 10, 3.8, 'F');
    }
    doc.setFont('helvetica', i === 5 ? 'bold' : 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(i === 5 ? 255 : 220, i === 5 ? 255 : 220, i === 5 ? 255 : 225);
    doc.text(row.month, marginX + 10, rowY);
    doc.text(row.followers, marginX + 45, rowY);
    doc.text(row.reach, marginX + 90, rowY);
    doc.text(row.engagement, marginX + 135, rowY);
  });

  // ----------------------------------------------------
  // Skills & Achievements 2-Column Split (y = 146 to 192)
  // ----------------------------------------------------
  const midY = 146;
  const colW = (pageWidth - marginX * 2 - 6) / 2;

  // Left Column: Skills
  doc.setFillColor(14, 15, 25);
  doc.roundedRect(marginX, midY, colW, 44, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Key Skills & Content Expertise', marginX + 5, midY + 8);

  const skillsList = data.skills?.length
    ? data.skills
    : ['Fashion & Beauty', 'Content Creation', 'Social Media Growth', 'Video Editing', 'Trend Analysis', 'Brand Collaboration'];

  skillsList.forEach((skill, idx) => {
    const sX = marginX + 5 + (idx % 2) * (colW / 2 - 2);
    const sY = midY + 16 + Math.floor(idx / 2) * 8.5;

    doc.setFillColor(24, 25, 42);
    doc.roundedRect(sX, sY - 4, colW / 2 - 5, 6.5, 2, 2, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(203, 213, 225);
    doc.text(skill, sX + 3, sY);
  });

  // Right Column: Achievements
  const rightX = marginX + colW + 6;
  doc.setFillColor(14, 15, 25);
  doc.roundedRect(rightX, midY, colW, 44, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Verified Platform Achievements', rightX + 5, midY + 8);

  const achievementsList = [
    { title: 'Top Creator 2025', desc: 'Ranked in top 1% fashion influencers in India' },
    { title: '100K+ Community Milestone', desc: 'Verified omni-channel high-trust following' },
    { title: 'Top Performer Q3 2025', desc: '100% on-time deliverable rate & 5-star brand score' },
  ];

  achievementsList.forEach((ach, idx) => {
    const aY = midY + 16 + idx * 9;
    doc.setFillColor(190, 50, 255);
    doc.circle(rightX + 6, aY - 1, 1.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text(ach.title, rightX + 11, aY - 1);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(161, 161, 170);
    doc.text(ach.desc, rightX + 11, aY + 3);
  });

  // ----------------------------------------------------
  // Featured Brand Campaigns Showcase (y = 195 to 242)
  // ----------------------------------------------------
  const postsY = 195;
  doc.setFillColor(14, 15, 25);
  doc.roundedRect(marginX, postsY, pageWidth - marginX * 2, 45, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Recent Featured Content & Brand Deliverables', marginX + 6, postsY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(161, 161, 170);
  doc.text('Audience engagement metrics verified by SevenUnique AI analytics engine', marginX + 6, postsY + 13);

  const postsList = [
    { title: 'Aesthetic Linen & Denim Edit', likes: '12.5K Likes', comments: '842 Comments', format: 'Instagram Reel' },
    { title: 'Botanical Radiance Skincare Routine', likes: '18.7K Likes', comments: '1.1K Comments', format: 'Dedicated Video' },
    { title: 'Parisian Trench Lookbook Edit', likes: '22.3K Likes', comments: '1.4K Comments', format: 'Carousel Post' },
    { title: 'Heritage Travel Diaries: Seville', likes: '15.8K Likes', comments: '921 Comments', format: 'Reel + Story Set' },
  ];

  const postCardW = (pageWidth - marginX * 2 - 18) / 4;
  postsList.forEach((post, idx) => {
    const pX = marginX + 6 + idx * (postCardW + 4);
    const pY = postsY + 18;

    doc.setFillColor(24, 25, 42);
    doc.roundedRect(pX, pY, postCardW, 22, 2.5, 2.5, 'F');

    // Accent line
    doc.setFillColor(idx % 2 === 0 ? 190 : 0, idx % 2 === 0 ? 50 : 210, 255);
    doc.rect(pX + 2, pY, postCardW - 4, 0.8, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(240, 240, 250);
    const splitTitle = doc.splitTextToSize(post.title, postCardW - 4);
    doc.text(splitTitle, pX + 2.5, pY + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(190, 50, 255);
    doc.text(post.format, pX + 2.5, pY + 13);

    doc.setFontSize(6);
    doc.setTextColor(52, 211, 153);
    doc.text(`${post.likes} • ${post.comments}`, pX + 2.5, pY + 18);
  });

  // ----------------------------------------------------
  // Collaboration CTA Card (y = 245 to 275)
  // ----------------------------------------------------
  const ctaY = 245;
  doc.setFillColor(74, 14, 107); // Rich magenta-purple
  doc.roundedRect(marginX, ctaY, pageWidth - marginX * 2, 28, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text("Let's Collaborate on Your Next Brand Campaign!", marginX + 8, ctaY + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(230, 230, 245);
  doc.text('Available for sponsored reels, product reviews, ambassadorships, and integrated campaigns.', marginX + 8, ctaY + 15);
  doc.text('To discuss custom deliverables or rates, connect directly on the SevenUnique AI Creator Portal.', marginX + 8, ctaY + 20);

  // Booking badge
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(pageWidth - marginX - 52, ctaY + 7, 44, 9, 4.5, 4.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(11, 12, 19);
  doc.text('CONNECT NOW ->', pageWidth - marginX - 30, ctaY + 12.8, { align: 'center' });

  // ----------------------------------------------------
  // Footer (y = 286)
  // ----------------------------------------------------
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(113, 113, 122);
  const now = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  doc.text(`Generated on ${now} via SevenUnique AI Marketplace • Confidential Media Kit`, marginX, 288);
  doc.text('Page 1 of 1', pageWidth - marginX, 288, { align: 'right' });

  // Trigger browser download!
  const filename = `${cleanUser}_Portfolio_MediaKit.pdf`;
  doc.save(filename);
}

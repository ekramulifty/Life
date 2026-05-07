// Digital Donation Certificate Generator
// Uses HTML Canvas to generate a beautiful PDF certificate

async function generateCertificate({ donorName, bloodGroup, donationDate, certificateId, totalDonations, hospitalName }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 850;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 1200, 850);
  bg.addColorStop(0, '#FDF6EC');
  bg.addColorStop(1, '#FAF0E6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 850);

  // Decorative border - outer
  ctx.strokeStyle = '#C0392B';
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 1160, 810);

  // Decorative border - inner
  ctx.strokeStyle = '#C9A84C';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 1136, 786);

  // Corner decorations
  const corners = [[40, 40], [1160, 40], [40, 810], [1160, 810]];
  corners.forEach(([x, y]) => {
    ctx.fillStyle = '#C0392B';
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C9A84C';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Red banner at top
  const bannerGrad = ctx.createLinearGradient(0, 60, 0, 160);
  bannerGrad.addColorStop(0, 'rgba(139,0,0,0.06)');
  bannerGrad.addColorStop(1, 'rgba(139,0,0,0)');
  ctx.fillStyle = bannerGrad;
  ctx.fillRect(40, 60, 1120, 120);

  // Blood drop icons (decorative)
  ctx.font = '40px serif';
  ctx.fillText('🩸', 80, 120);
  ctx.fillText('🩸', 1070, 120);

  // Title
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px DM Sans, sans-serif';
  ctx.fillStyle = '#8B6355';
  ctx.fillText('LIFEFLOW BLOOD BANK MANAGEMENT SYSTEM', 600, 85);

  ctx.font = 'bold 52px Playfair Display, Georgia, serif';
  ctx.fillStyle = '#8B0000';
  ctx.fillText('Certificate of Donation', 600, 155);

  // Gold divider line
  ctx.strokeStyle = '#C9A84C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(200, 175);
  ctx.lineTo(1000, 175);
  ctx.stroke();

  // "This is to certify that"
  ctx.font = '22px DM Sans, sans-serif';
  ctx.fillStyle = '#5D3A2E';
  ctx.fillText('This is to certify that', 600, 230);

  // Donor Name
  ctx.font = 'bold 56px Playfair Display, Georgia, serif';
  ctx.fillStyle = '#C0392B';
  ctx.fillText(donorName, 600, 310);

  // Underline
  const nameWidth = ctx.measureText(donorName).width;
  ctx.strokeStyle = '#C9A84C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(600 - nameWidth / 2, 325);
  ctx.lineTo(600 + nameWidth / 2, 325);
  ctx.stroke();

  // "has voluntarily donated blood"
  ctx.font = '22px DM Sans, sans-serif';
  ctx.fillStyle = '#5D3A2E';
  ctx.fillText('has voluntarily donated blood, thereby saving lives and serving humanity.', 600, 375);

  // Blood group badge
  ctx.fillStyle = '#C0392B';
  ctx.beginPath();
  roundRect(ctx, 490, 400, 220, 90, 45);
  ctx.fill();
  ctx.fillStyle = 'white';
  ctx.font = 'bold 40px Playfair Display, Georgia, serif';
  ctx.fillText(bloodGroup, 600, 460);

  ctx.font = 'bold 13px DM Sans, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('BLOOD GROUP', 600, 480);

  // Details section
  ctx.textAlign = 'left';

  const detailsX = 120;
  const detailsY = 530;

  // Date of Donation
  ctx.fillStyle = '#8B6355';
  ctx.font = '14px DM Sans, sans-serif';
  ctx.fillText('DATE OF DONATION', detailsX, detailsY);
  ctx.fillStyle = '#2C1810';
  ctx.font = 'bold 22px DM Sans, sans-serif';
  ctx.fillText(new Date(donationDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }), detailsX, detailsY + 30);

  // Hospital
  ctx.fillStyle = '#8B6355';
  ctx.font = '14px DM Sans, sans-serif';
  ctx.fillText('DONATION CENTER', 440, detailsY);
  ctx.fillStyle = '#2C1810';
  ctx.font = 'bold 22px DM Sans, sans-serif';
  ctx.fillText(hospitalName || 'LifeFlow Blood Bank', 440, detailsY + 30);

  // Total donations
  ctx.fillStyle = '#8B6355';
  ctx.font = '14px DM Sans, sans-serif';
  ctx.fillText('TOTAL DONATIONS', 780, detailsY);
  ctx.fillStyle = '#C0392B';
  ctx.font = 'bold 36px Playfair Display, Georgia, serif';
  ctx.fillText('#' + totalDonations, 780, detailsY + 35);

  // Divider
  ctx.strokeStyle = 'rgba(192,57,43,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(100, 610);
  ctx.lineTo(1100, 610);
  ctx.stroke();

  // Signature area (left)
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#8B6355';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(220, 720);
  ctx.lineTo(420, 720);
  ctx.stroke();
  ctx.fillStyle = '#8B6355';
  ctx.font = '13px DM Sans, sans-serif';
  ctx.fillText('Authorized Signatory', 320, 740);
  ctx.font = 'bold 14px DM Sans, sans-serif';
  ctx.fillStyle = '#2C1810';
  ctx.fillText('Dr. Admin', 320, 758);

  // Seal (right)
  ctx.strokeStyle = 'rgba(192,57,43,0.15)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(950, 700, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(950, 700, 60, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(192,57,43,0.06)';
  ctx.beginPath();
  ctx.arc(950, 700, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#C0392B';
  ctx.font = 'bold 24px DM Sans, sans-serif';
  ctx.fillText('🩸', 950, 695);
  ctx.font = 'bold 11px DM Sans, sans-serif';
  ctx.fillText('LIFEFLOW', 950, 720);
  ctx.font = '10px DM Sans, sans-serif';
  ctx.fillStyle = '#8B6355';
  ctx.fillText('VERIFIED', 950, 738);

  // Certificate ID at bottom
  ctx.fillStyle = '#8B6355';
  ctx.font = '13px DM Sans, sans-serif';
  ctx.fillText('Certificate ID: ' + certificateId, 600, 790);

  // Convert to PNG and download
  const link = document.createElement('a');
  link.download = `LifeFlow_Certificate_${donorName.replace(/\s+/g, '_')}_${certificateId}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();

  return canvas.toDataURL('image/png');
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
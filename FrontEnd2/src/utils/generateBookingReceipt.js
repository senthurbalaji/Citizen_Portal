import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * generateBookingReceipt
 * Uses html2canvas to render a styled HTML receipt into a PDF.
 * Supports ₹ symbol, custom fonts, dynamic content, and full CSS styling.
 */
export const generateBookingReceipt = async (booking) => {

    // ── Data cleanup ───────────────────────────────────────────────────────────
    const receiptNo = `RCP-${(booking.id || Date.now()).toString().slice(-8).toUpperCase()}`;
    const issueDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    const issueTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

    const serviceName = booking.service || booking.serviceName || 'Utility Service';
    const citizenName = booking.citizenName || 'N/A';
    const citizenPhone = booking.citizenPhone || 'N/A';
    const bookDate = booking.date || booking.preferredDate || '—';
    const bookTime = booking.time || booking.timeSlot || '—';
    const bookLocation = booking.location || booking.serviceLocation || '—';
    const assignedTo = booking.assignedTo || 'To be assigned';
    const paymentId = booking.paymentId || '';

    // ── Bill values ────────────────────────────────────────────────────────────
    const baseAmount = Number(booking.amount) || 0;
    const isFree = baseAmount === 0;
    const platformFee = isFree ? 0 : 25;
    const taxBase = baseAmount + platformFee;
    const cgst = isFree ? 0 : Math.round(taxBase * 0.09);
    const sgst = isFree ? 0 : Math.round(taxBase * 0.09);
    const grandTotal = isFree ? 0 : taxBase + cgst + sgst;

    // ── Status config ──────────────────────────────────────────────────────────
    const rawStatus = (booking.status || 'PENDING').toUpperCase();
    const statusMap = {
        PAID: { label: 'Confirmed', bg: '#DBEAFE', text: '#1D4ED8', border: '#BFDBFE' },
        ASSIGNED: { label: 'Assigned', bg: '#CFFAFE', text: '#0E7490', border: '#A5F3FC' },
        COMPLETED: { label: 'Completed', bg: '#DCFCE7', text: '#15803D', border: '#BBF7D0' },
        PENDING: { label: 'Pending', bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' },
    };
    const status = statusMap[rawStatus] || statusMap.PENDING;

    // ── HTML Template ──────────────────────────────────────────────────────────
    const html = `
    <div style="
        width: 794px;
        font-family: 'Segoe UI', Arial, sans-serif;
        background: #F8FAFF;
        padding: 0;
        margin: 0;
        color: #0F172A;
        box-sizing: border-box;
    ">

        <!-- HEADER -->
        <div style="
            background: linear-gradient(135deg, #0D47A1 0%, #1565C0 60%, #1976D2 100%);
            padding: 30px 36px 24px 36px;
            position: relative;
            overflow: hidden;
        ">
            <!-- Decorative circle -->
            <div style="
                position: absolute; top: -60px; right: -60px;
                width: 200px; height: 200px;
                border-radius: 50%;
                background: rgba(255,255,255,0.05);
            "></div>
            <div style="
                position: absolute; bottom: -40px; left: 120px;
                width: 120px; height: 120px;
                border-radius: 50%;
                background: rgba(255,255,255,0.04);
            "></div>

            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <!-- Left: Brand -->
                <div>
                    <div style="font-size: 22px; font-weight: 800; color: #fff; letter-spacing: -0.5px;">CitizenConnect</div>
                    <div style="font-size: 11px; color: #BFDBFE; margin-top: 2px; font-weight: 400;">Municipal Utility Services Portal</div>
                </div>
                <!-- Right: Receipt label -->
                <div style="text-align: right;">
                    <div style="font-size: 26px; font-weight: 800; color: #fff; letter-spacing: 1px;">RECEIPT</div>
                    <div style="font-size: 10px; color: #BFDBFE; margin-top: 2px; font-family: monospace;">${receiptNo}</div>
                </div>
            </div>

            <!-- Divider -->
            <div style="border-top: 1px dashed rgba(255,255,255,0.25); margin: 16px 0 14px;"></div>

            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="font-size: 10px; color: #BFDBFE;">
                    Issued: <strong style="color:#E0EFFF;">${issueDate}</strong> &nbsp;|&nbsp; ${issueTime}
                </div>
                <!-- Status pill -->
                <div style="
                    background: ${status.bg};
                    color: ${status.text};
                    border: 1px solid ${status.border};
                    padding: 4px 14px;
                    border-radius: 50px;
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: 0.5px;
                ">${status.label.toUpperCase()}</div>
            </div>
        </div>

        <!-- BODY -->
        <div style="padding: 24px 36px;">

            <!-- Service Card -->
            <div style="
                background: #fff;
                border-radius: 12px;
                border: 1px solid #E2E8F0;
                padding: 16px 20px;
                display: flex;
                align-items: center;
                gap: 16px;
                margin-bottom: 20px;
                box-shadow: 0 1px 4px rgba(13,71,161,0.06);
            ">
                <div style="
                    width: 50px; height: 50px; flex-shrink: 0;
                    background: #EFF6FF;
                    border-radius: 12px;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 22px; color: #1D4ED8;
                    font-weight: 800;
                ">&#9889;</div>
                <div>
                    <div style="font-size: 16px; font-weight: 800; color: #0D47A1;">${serviceName}</div>
                    <div style="font-size: 10px; color: #64748B; margin-top: 3px; font-family: monospace;">Ref: ${receiptNo}</div>
                </div>
            </div>

            <!-- Details Grid -->
            <div style="
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                margin-bottom: 10px;
            ">
                ${[
            { label: 'Citizen Name', value: citizenName },
            { label: 'Contact Number', value: citizenPhone },
            { label: 'Preferred Date', value: bookDate },
            { label: 'Time Slot', value: bookTime },
            { label: 'Assigned Staff', value: assignedTo },
            { label: 'Booking Status', value: status.label },
        ].map(f => `
                    <div style="
                        background: #fff;
                        border: 1px solid #E2E8F0;
                        border-radius: 10px;
                        padding: 10px 14px;
                    ">
                        <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #94A3B8; margin-bottom: 4px;">${f.label}</div>
                        <div style="font-size: 12px; font-weight: 700; color: #0F172A;">${f.value}</div>
                    </div>
                `).join('')}
            </div>

            <!-- Location (full width) -->
            <div style="
                background: #fff;
                border: 1px solid #E2E8F0;
                border-radius: 10px;
                padding: 10px 14px;
                margin-bottom: 20px;
            ">
                <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #94A3B8; margin-bottom: 4px;">Service Location</div>
                <div style="font-size: 12px; font-weight: 600; color: #0F172A; line-height: 1.5;">${bookLocation}</div>
            </div>

            <!-- Payment Summary -->
            <div style="
                background: #fff;
                border: 1px solid #E2E8F0;
                border-radius: 12px;
                overflow: hidden;
                margin-bottom: 14px;
                box-shadow: 0 1px 4px rgba(13,71,161,0.06);
            ">
                <!-- Section header -->
                <div style="
                    background: #0D47A1;
                    padding: 10px 18px;
                    font-size: 10px;
                    font-weight: 700;
                    color: #fff;
                    letter-spacing: 1px;
                ">PAYMENT SUMMARY</div>

                <!-- Bill rows -->
                ${isFree ? `
                    <div style="padding: 16px 18px; display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 13px; color: #64748B;">Service Charge</span>
                        <span style="font-size: 13px; font-weight: 700; color: #15803D; background: #DCFCE7; padding: 3px 12px; border-radius: 50px;">FREE SERVICE</span>
                    </div>
                ` : `
                    ${[
            { label: 'Service Charge (Base)', value: `&#8377;${baseAmount}`, bg: '#F8FAFF' },
            { label: 'Platform Fee', value: `&#8377;${platformFee}`, bg: '#FFFFFF' },
            { label: 'CGST @ 9%', value: `&#8377;${cgst}`, bg: '#F8FAFF' },
            { label: 'SGST @ 9%', value: `&#8377;${sgst}`, bg: '#FFFFFF' },
        ].map(r => `
                        <div style="
                            display: flex; justify-content: space-between; align-items: center;
                            padding: 10px 18px;
                            background: ${r.bg};
                            border-bottom: 1px solid #F1F5F9;
                        ">
                            <span style="font-size: 12px; color: #475569;">${r.label}</span>
                            <span style="font-size: 12px; font-weight: 600; color: #0F172A;">${r.value}</span>
                        </div>
                    `).join('')}
                `}

                <!-- Grand total -->
                <div style="
                    display: flex; justify-content: space-between; align-items: center;
                    padding: 14px 18px;
                    background: #EFF6FF;
                    border-top: 2px solid #BFDBFE;
                ">
                    <span style="font-size: 13px; font-weight: 800; color: #0D47A1;">GRAND TOTAL</span>
                    <span style="font-size: 20px; font-weight: 900; color: ${isFree ? '#15803D' : '#0D47A1'};">
                        ${isFree ? 'FREE' : `&#8377;${grandTotal}`}
                    </span>
                </div>
            </div>

            <!-- Payment Confirmation (only if paid) -->
            ${paymentId && paymentId !== 'PAYMENT-BYPASSED-DEV' ? `
            <div style="
                background: #F0FDF4;
                border: 1px solid #BBF7D0;
                border-radius: 10px;
                padding: 12px 18px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 14px;
            ">
                <div>
                    <div style="font-size: 10px; font-weight: 700; color: #15803D; letter-spacing: 0.5px;">PAYMENT VERIFIED</div>
                    <div style="font-size: 10px; color: #166534; margin-top: 3px; font-family: monospace;">${paymentId}</div>
                </div>
                <div style="font-size: 10px; font-weight: 700; color: #15803D; background: #DCFCE7; padding: 5px 12px; border-radius: 50px; border: 1px solid #BBF7D0;">
                    Paid via Razorpay
                </div>
            </div>
            ` : ''}

            <!-- Note -->
            <div style="
                background: #F1F5F9;
                border-radius: 8px;
                padding: 10px 14px;
                font-size: 9.5px;
                color: #64748B;
                line-height: 1.6;
                font-style: italic;
            ">
                This is a computer-generated receipt and is valid without a physical signature.
                For queries, please visit your nearest municipal office or contact CitizenConnect support.
            </div>
        </div>

        <!-- FOOTER -->
        <div style="
            background: #0D47A1;
            padding: 14px 36px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        ">
            <div style="font-size: 10px; color: #BFDBFE; font-weight: 600;">CitizenConnect  &mdash;  Municipal Services Portal</div>
            <div style="font-size: 9px; color: #93C5FD;">Generated: ${issueDate}</div>
        </div>
    </div>`;

    // ── Render HTML to canvas then to PDF ──────────────────────────────────────
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;left:-9999px;top:0;z-index:-1;width:794px;';
    container.innerHTML = html;
    document.body.appendChild(container);

    try {
        const canvas = await html2canvas(container, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#F8FAFF',
            width: 794,
        });

        const imgData = canvas.toDataURL('image/png');
        const imgWidth = 210;                                   // A4 width mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        const doc = new jsPDF({
            unit: 'mm',
            format: imgHeight > 297 ? [imgWidth, imgHeight] : 'a4',
            orientation: 'portrait',
        });

        doc.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
        doc.save(`Receipt-${receiptNo}.pdf`);
    } finally {
        document.body.removeChild(container);
    }
};

import type { Transaction } from '@/types/banking';
import { money } from '@/lib/format';

export function buildAureviaReceiptHtml(params: {
  tx: Transaction;
    holderName: string;
      accountNumber: string;
      }): string {
        const { tx, holderName, accountNumber } = params;
          const isCredit = tx.credit_minor > 0;
            const minor = isCredit ? tx.credit_minor : tx.debit_minor;
              const amountStr = money(minor, 'USD');
                const balStr = money(tx.balance_minor, 'USD');
                  const txType = isCredit ? 'Inbound SWIFT / Wire Credit' : tx.kind.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
                    const dateStr = new Date(tx.created_at).toLocaleString('en-US', {
                        month: 'short',
                            day: 'numeric',
                                year: 'numeric',
                                    hour: '2-digit',
                                        minute: '2-digit',
                                            timeZone: 'UTC',
                                              }) + ' UTC';
                                                const parts = tx.description.split('—').map((s) => s.trim());
                                                  const memo = parts[0] || tx.description;
                                                    const counterparty = parts[1] || (isCredit ? 'External Remitting Institution' : 'Beneficiary Account');

                                                      return `<!DOCTYPE html>
                                                      <html><head><meta charset="utf-8"/><title>Transaction Receipt - ${tx.reference}</title>
                                                      <style>
                                                      *{box-sizing:border-box;margin:0;padding:0}
                                                      body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;background:#f3f4f6;color:#111827;padding:28px 16px}
                                                      .sheet{max-width:460px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 28px rgba(15,23,42,0.08);border:1px solid #e5e7eb}
                                                      .top{background:#1B4D2E;color:#ffffff;padding:22px 24px;display:flex;justify-content:space-between;align-items:center}
                                                      .brand{font-size:18px;font-weight:700;letter-spacing:0.12em}
                                                      .sub{font-size:10px;letter-spacing:0.18em;color:#E5C16C;margin-top:3px;text-transform:uppercase}
                                                      .doc-tag{font-size:11px;font-weight:600;background:rgba(255,255,255,0.12);padding:5px 10px;border-radius:6px;letter-spacing:0.04em}
                                                      .hero{text-align:center;padding:28px 24px 22px;border-bottom:1px solid #f1f5f9}
                                                      .hero-label{font-size:12px;color:#64748b;font-weight:500}
                                                      .hero-amt{font-size:34px;font-weight:700;color:#111827;margin:6px 0 12px;letter-spacing:-0.02em}
                                                      .pill{display:inline-flex;align-items:center;gap:6px;background:#ecfdf5;color:#059669;border:1px solid #a7f3d0;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:600}
                                                      .dot{width:7px;height:7px;border-radius:50%;background:#10b981}
                                                      .rows{padding:8px 24px}
                                                      .row{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding:13px 0;border-bottom:1px solid #f1f5f9;font-size:13px}
                                                      .row:last-child{border-bottom:none}
                                                      .lbl{color:#64748b;flex-shrink:0}
                                                      .val{color:#111827;font-weight:600;text-align:right;word-break:break-word}
                                                      .box{margin:8px 24px 20px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px}
                                                      .box-title{font-size:12px;font-weight:700;color:#0f172a;margin-bottom:10px;text-transform:uppercase;letter-spacing:0.05em}
                                                      .b-row{display:flex;justify-content:space-between;font-size:13px;padding:5px 0;color:#475569}
                                                      .b-total{display:flex;justify-content:space-between;font-size:14px;font-weight:700;color:#1B4D2E;border-top:1px solid #e2e8f0;margin-top:8px;padding-top:10px}
                                                      .foot{background:#FAF8F2;padding:16px 24px;border-top:1px solid #e5e0d3;font-size:11px;color:#64748b;line-height:1.5;text-align:center}
                                                      @media print{body{background:#fff;padding:0}.sheet{box-shadow:none;border:none;max-width:100%}}
                                                      </style></head><body>
                                                      <div class="sheet">
                                                        <div class="top">
                                                            <div><div class="brand">AUREVIA</div><div class="sub">Swiss Private Bank · Zurich</div></div>
                                                                <div class="doc-tag">TRANSACTION RECEIPT</div>
                                                                  </div>
                                                                    <div class="hero">
                                                                        <div class="hero-label">${isCredit ? 'Amount Credited (USD)' : 'Amount Sent (USD)'}</div>
                                                                            <div class="hero-amt">${amountStr}</div>
                                                                                <span class="pill"><span class="dot"></span>Completed</span>
                                                                                  </div>
                                                                                    <div class="rows">
                                                                                        <div class="row"><span class="lbl">Transaction ID</span><span class="val">${tx.reference}</span></div>
                                                                                            <div class="row"><span class="lbl">Date & Time</span><span class="val">${dateStr}</span></div>
                                                                                                <div class="row"><span class="lbl">Transaction Type</span><span class="val">${txType}</span></div>
                                                                                                    <div class="row"><span class="lbl">${isCredit ? 'Beneficiary Account' : 'From Account'}</span><span class="val">${holderName} · ••••${accountNumber.slice(-4)}</span></div>
                                                                                                        <div class="row"><span class="lbl">${isCredit ? 'Remitter / Originator' : 'Recipient / Counterparty'}</span><span class="val">${counterparty}</span></div>
                                                                                                            <div class="row"><span class="lbl">Payment Reference</span><span class="val">${memo}</span></div>
                                                                                                              </div>
                                                                                                                <div class="box">
                                                                                                                    <div class="box-title">Amount Breakdown</div>
                                                                                                                        <div class="b-row"><span>Principal Amount</span><span>${amountStr}</span></div>
                                                                                                                            <div class="b-row"><span>Private Client Wire Fee</span><span>$0.00</span></div>
                                                                                                                                <div class="b-row"><span>Resulting Ledger Balance</span><span>${balStr}</span></div>
                                                                                                                                    <div class="b-total"><span>Total Settled (USD)</span><span>${amountStr}</span></div>
                                                                                                                                      </div>
                                                                                                                                        <div class="foot">Aurevia Swiss Private Bank AG · Bahnhofstrasse 42, 8001 Zürich · SWIFT: AURVCHZZXXX<br/>Official electronic settlement advice. No physical signature required.</div>
                                                                                                                                        </div>
                                                                                                                                        <script>window.onload=function(){window.print();};</script>
                                                                                                                                        </body></html>`;
                                                                                                                                        }
                                                                                                                                        
'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  DollarSign,
  FileSearch,
  FileText,
  ReceiptText,
  Tags,
  TrendingUp,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import LeadForm from './LeadForm';
import styles from './invoice-recovery.module.css';
import type { PricingTier } from '@/lib/invoice-recovery/leads';

type CaptureIntent = { source: 'nav' | 'pricing'; tier?: PricingTier };

const invoiceStudy = 'https://www.fsrmagazine.com/industry-news/overcharges-continue-show-restaurant-invoices/';
const marginSource = 'https://restaurant.org/research-and-media/research/restaurant-economic-insights/analysis-commentary/new-association-report-helps-operators-gauge-their-restaurant-performance/';

const pains = [
  {
    icon: TrendingUp,
    text: "Chicken breast goes from $3.80 to $3.98 a pound and nobody catches it until the P&L looks wrong.",
  },
  {
    icon: Tags,
    text: "Item codes quietly change — same product, new SKU, higher price — so the hike never matches last week's line.",
  },
  {
    icon: ReceiptText,
    text: 'The credit your rep promised at the table never shows up on an invoice. You find out months later, if ever.',
  },
  {
    icon: ClipboardList,
    text: 'Your AP person gets 150 invoices a week across a dozen vendors. Checking every line against every contract is a full-time job nobody has.',
  },
];

const steps = [
  {
    title: 'Send your invoices and contracts.',
    text: "Forward PDFs or upload them; we load each vendor's contract pricing once. Every line now has something to be checked against.",
  },
  {
    title: 'We flag every dollar out of place.',
    text: 'Prices above contract, renamed SKUs, surcharges you never agreed to, credits that never landed — totaled into a one-page report by vendor.',
  },
  {
    title: 'We chase the credit until it books.',
    text: 'Claims get drafted with full backup and tracked through your distributor rep to cash or credit. You keep 75% of everything recovered.',
  },
];

const benefits = [
  {
    icon: FileSearch,
    title: 'Every line, every invoice',
    text: 'Nothing gets skimmed — each line item is matched to your contract price, so creep gets caught the week it starts.',
  },
  {
    icon: CheckCircle2,
    title: 'Credits that actually land',
    text: "Flags don't help if nobody follows up. Every claim is tracked to resolution — cash back or credit on a future invoice.",
  },
  {
    icon: DollarSign,
    title: 'Nothing upfront, ever',
    text: 'No subscription, no seat fees. We take 25% of recovered cash, so we only make money when you get yours back.',
    note: 'Free Lookback and Full Recovery. Enterprise includes an annual fee.',
  },
  {
    icon: ArrowLeftRight,
    title: 'Catches the rename trick',
    text: 'When a distributor swaps the item code to hide a price hike, the audit matches the product — not the SKU — to your contract.',
  },
  {
    icon: ReceiptText,
    title: 'Promised credits, verified on paper',
    text: 'Shorted cases, negotiated credits, spoilage adjustments — tracked until they appear on an actual invoice.',
  },
  {
    icon: FileText,
    title: 'One page a month, not a project',
    text: 'A monthly recap of dollars identified, claimed, and recovered per vendor. Five minutes to read, zero hours to produce.',
  },
];

const tiers: {
  name: PricingTier;
  price: string;
  priceDetail?: string;
  features: string[];
  fit: string;
  button: string;
  recommended?: boolean;
}[] = [
  {
    name: 'Free Lookback',
    price: '$0',
    features: [
      "90 days of one distributor's invoices audited",
      'One-page report: dollars identified, by error type',
      'Your signed contract loaded and checked',
      'No obligation, no payment details',
    ],
    fit: 'groups that want proof before committing to anything.',
    button: 'Claim my free lookback',
  },
  {
    name: 'Full Recovery',
    price: '25%',
    priceDetail: 'of recovered cash',
    features: [
      'All vendors, every new invoice audited',
      'Claims drafted with backup and tracked to resolution',
      'Monthly recovery recap per vendor',
      '60-day out, no monthly fee ever',
    ],
    fit: 'groups ready to close the leak across every distributor.',
    button: 'Start full recovery',
    recommended: true,
  },
  {
    name: 'Enterprise Recovery',
    price: '$10,000/yr',
    priceDetail: '+ 15% of recovered cash',
    features: [
      'Everything in Full Recovery at a lower contingency rate',
      'Higher invoice volume limits across unlimited vendors',
      'Priority claim handling and a dedicated contact',
      'Quarterly recovery review with your finance team',
    ],
    fit: 'groups with 30+ units and serious distributor volume.',
    button: 'Talk enterprise recovery',
  },
];

const faqs = [
  {
    question: 'Will filing claims damage my relationship with Sysco or US Foods?',
    answer: "Claims are drafted the way a careful AP manager would write them — invoice number, line item, contract reference, backup attached. Distributors process legitimate credit requests every day; you're asking for the price you signed, not picking a fight. We also coach you on pacing claims so the relationship stays workable.",
  },
  {
    question: '25% of recoveries sounds steep. Why not just do this in-house?',
    answer: "You can — the process is: log every price change on every invoice the day it lands, map items to contracts, draft claims, follow up for weeks. Most 5–100 unit groups can't staff that. With us, 75% of money you're currently losing 100% of comes back, with zero added payroll.",
  },
  {
    question: 'How much work is this for my team?',
    answer: 'Forwarding invoice PDFs and sharing your signed contracts once per vendor. No system migration, no new software for your AP team to learn, no change to how you pay vendors.',
  },
  {
    question: 'Is my invoice and contract data safe?',
    answer: "Your documents are used for one purpose: auditing your invoices against your contracts. They're never shared with other operators, distributors, or anyone else, and you can request deletion of everything at any time.",
  },
  {
    question: 'Is this available yet?',
    answer: "We're opening a limited number of founding-group spots now. Signing up reserves your free 90-day lookback on one distributor account — first lookbacks begin in the coming weeks, in signup order.",
  },
  {
    question: 'What if you find nothing?',
    answer: "Then the lookback cost you nothing and you've confirmed your vendors are billing clean — worth knowing on a 2.8% margin.",
  },
];

export default function InvoiceRecovery() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [captureIntent, setCaptureIntent] = useState<CaptureIntent | null>(null);

  useEffect(() => {
    if (!captureIntent) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    dialog?.querySelector<HTMLInputElement>('input[type="email"]')?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [captureIntent]);

  function openCapture(intent: CaptureIntent, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    setCaptureIntent(intent);
  }

  function finishClosing() {
    setCaptureIntent(null);
    triggerRef.current?.focus();
  }

  return (
    <div className={styles.page}>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <nav className="container nav-inner" aria-label="Main navigation">
          <Link className="brand" href="/" aria-label="Service Ghost home">
            <Image className="brand-logo" src="/brand/ghost-ui.svg" alt="" width={28} height={28} />
            <span className="brand-copy"><span>Service Ghost</span><span className="brand-offer">Invoice Recovery</span></span>
          </Link>
          <div className="nav-links">
            <a href="#how-it-works">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </div>
          <button
            className="button button-primary nav-cta"
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => openCapture({ source: 'nav' }, event.currentTarget)}
          >
            Get my free 90-day lookback
          </button>
        </nav>
      </header>

      <main id="main">
        <section className="section hero" id="top" aria-labelledby="hero-heading">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow offer-label">Invoice Recovery <span>Founding-group early access</span></p>
              <h1 id="hero-heading">Get back the money your distributors overbilled you</h1>
              <p className="hero-subheadline">For restaurant groups running 5–100 locations: every invoice line checked against your signed contract, every credit chased until it lands.</p>
              <LeadForm source="hero" id="hero-capture" />
              <p className="hero-credibility">
                A <a href={invoiceStudy} target="_blank" rel="noopener noreferrer">2015 Consolidated Concepts analysis</a> of more than 11,000 invoices across 400 restaurants reported overcharges on 35% of them.
              </p>
            </div>
            <figure className="hero-visual">
              <Image
                className="hero-image"
                src="/invoice-recovery/hero.webp"
                alt="A delivery invoice on a metal clipboard on a stainless kitchen counter, with line items circled and a total handwritten in green ink."
                width={1120}
                height={1400}
                sizes="(max-width: 760px) calc(100vw - 48px), (max-width: 1128px) 42vw, 440px"
                priority
              />
              <figcaption className="hero-image-note">A closer look at the numbers you already have.</figcaption>
            </figure>
          </div>
        </section>

        <section className="section surface-section problem" aria-labelledby="problem-heading">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">The everyday cost of unchecked invoices</p>
              <h2 id="problem-heading">The leak is in your AP inbox</h2>
            </div>
            <div className="problem-grid">
              {pains.map(({ icon: Icon, text }) => (
                <div className="problem-item" key={text}>
                  <Icon className="icon" size={24} strokeWidth={1.5} aria-hidden="true" />
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section how-it-works" id="how-it-works" aria-labelledby="how-heading">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">How it works</p>
              <h2 id="how-heading">Three steps to the first credit</h2>
            </div>
            <ol className="steps-grid">
              {steps.map((step, index) => (
                <li className="step-card" key={step.title}>
                  <span className="step-number" aria-hidden="true">{index + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section surface-section demo" id="demo" aria-labelledby="demo-heading">
          <div className="container">
            <div className="section-heading demo-heading">
              <p className="eyebrow">Contract-Match Invoice Audit</p>
              <h2 id="demo-heading">Here&apos;s a real-world week — one invoice, four flags, $187.31.</h2>
              <p className="demo-disclaimer">Illustrative worked example. Amounts shown are a demonstration, not a customer result.</p>
            </div>
            <div className="demo-grid">
              <div className="demo-column">
                <h3 className="demo-panel-title">What your AP person sees</h3>
                <article className="invoice-panel" aria-label="Illustrative distributor invoice excerpt">
                  <div className="invoice-topline">
                    <FileText className="icon" size={24} strokeWidth={1.5} aria-hidden="true" />
                    <span>Distributor invoice</span>
                  </div>
                  <div className="invoice-meta">
                    <strong>Invoice #4471920</strong>
                    <span>Oct 14 · 12-unit restaurant group</span>
                    <span>Invoice excerpt</span>
                  </div>
                  <div className="invoice-table-heading" aria-hidden="true">
                    <span>Item / quantity</span>
                    <span>Billed price</span>
                  </div>
                  <ol className="invoice-lines" aria-label="Flagged invoice lines">
                    <li className="invoice-line flagged" value={4}>
                      <span className="invoice-line-number">Line 4</span>
                      <div className="invoice-line-copy">
                        <strong>Chicken Breast Bnls/Sklss 4/10lb</strong>
                        <span>6 cs</span>
                      </div>
                      <span className="invoice-line-price">$3.98/lb</span>
                    </li>
                    <li className="invoice-line flagged" value={9}>
                      <span className="invoice-line-number">Line 9</span>
                      <div className="invoice-line-copy">
                        <strong>Item 2041180 Beef Tenderloin Trmd</strong>
                        <span>28 lb</span>
                      </div>
                      <span className="invoice-line-price">$11.46/lb</span>
                    </li>
                    <li className="invoice-line flagged" value={12}>
                      <span className="invoice-line-number">Line 12</span>
                      <div className="invoice-line-copy"><strong>Fuel Surcharge</strong></div>
                      <span className="invoice-line-price">$14.75</span>
                    </li>
                  </ol>
                  <div className="invoice-footer flagged">
                    <span>Credits applied:</span>
                    <strong>$0.00</strong>
                  </div>
                </article>
              </div>
              <div className="demo-column">
                <h3 className="demo-panel-title">Your Service Ghost recovery report</h3>
                <article className="report-panel" aria-labelledby="report-title">
                  <div className="report-topline">
                    <span className="eyebrow" id="report-title">Audit report</span>
                    <span>Invoice #4471920 · Oct 14</span>
                  </div>
                  <ol className="report-flags">
                    <li className="report-flag">
                      <p className="flag-label">Flag 1 — Price above contract.</p>
                      <p>Chicken breast billed $3.98/lb; your contract holds $3.80/lb through Dec 31. 6 cases → <strong>$43.20 over.</strong></p>
                    </li>
                    <li className="report-flag">
                      <p className="flag-label">Flag 2 — Renamed item code.</p>
                      <p>Item 2041180 &quot;Beef Tenderloin Trmd&quot; is your contracted item 2041175 &quot;Beef Tender PSMO&quot; under a new code, billed $11.46/lb vs. contract $10.84/lb. 28 lb → <strong>$17.36 over.</strong></p>
                    </li>
                    <li className="report-flag">
                      <p className="flag-label">Flag 3 — Unauthorized surcharge.</p>
                      <p>$14.75 fuel surcharge; contract §6 specifies delivered pricing, no surcharges. → <strong>$14.75.</strong></p>
                    </li>
                    <li className="report-flag">
                      <p className="flag-label">Flag 4 — Missing credit.</p>
                      <p>$112.00 credit for shorted produce (issued Sept 22) never applied. → <strong>$112.00.</strong></p>
                    </li>
                  </ol>
                  <div className="report-total">
                    <span>Total flagged this invoice:</span>
                    <strong>$187.31</strong>
                  </div>
                </article>
                <article className="credit-draft">
                  <h3>Drafted credit request — ready to send</h3>
                  <p>Hi Mark — on invoice #4471920 (10/14), line 4 bills chicken breast at $3.98/lb. Our signed contract holds $3.80/lb through 12/31. Please issue a credit of $43.20 on our next invoice. Backup attached. Also flagging three additional items below…</p>
                </article>
              </div>
            </div>
            <div className="demo-capture">
              <p>Founding-group early access plus a free 90-day lookback audit of one distributor account — a one-page report of every overcharge found, with zero obligation and no payment details.</p>
              <LeadForm source="demo" id="demo-capture" />
            </div>
          </div>
        </section>

        <section className="section benefits" aria-labelledby="benefits-heading">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">From the invoice to the credit</p>
              <h2 id="benefits-heading">Built for restaurant finance teams</h2>
            </div>
            <div className="benefits-grid">
              {benefits.map(({ icon: Icon, title, text, note }) => (
                <article className="benefit-card" key={title}>
                  <Icon className="icon" size={24} strokeWidth={1.5} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                  {note && <p className="benefit-note">{note}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section surface-section pricing" id="pricing" aria-labelledby="pricing-heading">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">Pricing</p>
              <h2 id="pricing-heading">You pay from recovered money, not your budget</h2>
            </div>
            <div className="pricing-grid">
              {tiers.map((tier) => (
                <article className={`pricing-card${tier.recommended ? ' recommended' : ''}`} key={tier.name}>
                  {tier.recommended && <span className="recommended-badge">Recommended</span>}
                  <h3 className="tier-name">{tier.name}</h3>
                  <p className="tier-price">
                    <strong>{tier.price}</strong>
                    {tier.priceDetail && <span>{tier.priceDetail}</span>}
                  </p>
                  <ul className="tier-features">
                    {tier.features.map((feature) => (
                      <li key={feature}>
                        <Check className="icon" size={24} strokeWidth={1.5} aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="tier-fit"><strong>Best for:</strong> {tier.fit}</p>
                  <button
                    className={`button ${tier.recommended ? 'button-primary' : 'button-secondary'}`}
                    type="button"
                    aria-haspopup="dialog"
                    onClick={(event) => openCapture({ source: 'pricing', tier: tier.name }, event.currentTarget)}
                  >
                    {tier.button}
                  </button>
                </article>
              ))}
            </div>
            <p className="pricing-note">Founding-group early access. Choose a tier to register your interest. No checkout or payment details.</p>
          </div>
        </section>

        <section className="section faq" id="faq" aria-labelledby="faq-heading">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">FAQ</p>
              <h2 id="faq-heading">Before you send an invoice</h2>
            </div>
            <div className="faq-list">
              {faqs.map(({ question, answer }) => (
                <details className="faq-item" key={question}>
                  <summary>
                    <span>{question}</span>
                    <ChevronDown className="icon" size={24} strokeWidth={1.5} aria-hidden="true" />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section final-cta" aria-labelledby="final-heading">
          <div className="container final-cta-inner">
            <h2 id="final-heading">On a 2.8% margin, every overbilled invoice dollar matters — and it&apos;s sitting in PDFs you already have.</h2>
            <p>Founding groups get a free 90-day lookback on one distributor account. If we find nothing, you owe nothing.</p>
            <LeadForm source="final" id="final-capture" />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <Link className="brand" href="/" aria-label="Service Ghost home">
            <Image className="brand-logo" src="/brand/ghost-ui.svg" alt="" width={28} height={28} loading="lazy" />
            <span className="brand-copy"><span>Service Ghost</span><span className="brand-offer">Invoice Recovery</span></span>
          </Link>
          <p className="footer-note">Invoice Recovery by Service Ghost. Founding-group early access. No spam, no sharing your email — one message when your lookback spot opens.</p>
          <p className="footer-sources">
            Sources: <a href={invoiceStudy} target="_blank" rel="noopener noreferrer">Consolidated Concepts&apos; 2015 analysis, reported by FSR</a>; <a href={marginSource} target="_blank" rel="noopener noreferrer">National Restaurant Association: 2024 median full-service pretax margin</a>.
          </p>
        </div>
      </footer>

      <dialog className="capture-dialog" ref={dialogRef} aria-labelledby="capture-dialog-title" aria-describedby="capture-dialog-description" onClose={finishClosing}>
        <div className="dialog-inner">
          <button className="dialog-close" type="button" aria-label="Close signup form" onClick={() => dialogRef.current?.close()}>
            <X className="icon" size={24} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <p className="eyebrow dialog-eyebrow">Invoice Recovery · Founding-group early access{captureIntent?.tier ? ` · ${captureIntent.tier}` : ''}</p>
          <h2 className="dialog-title" id="capture-dialog-title">Get my free 90-day lookback</h2>
          <p className="dialog-copy" id="capture-dialog-description">One distributor account. A one-page report of every overcharge found. Zero obligation and no payment details.</p>
          {captureIntent && <LeadForm key={`${captureIntent.source}-${captureIntent.tier ?? 'lookback'}`} source={captureIntent.source} tier={captureIntent.tier} id="dialog-capture" />}
        </div>
      </dialog>
    </div>
  );
}

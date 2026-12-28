import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, Check,
  CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Download,
  ExternalLink, FileCheck2, FileText, Fingerprint, Globe2, Leaf, LockKeyhole,
  Menu, Package, Plus, QrCode, RefreshCw, ScanLine, ShieldCheck, Sprout,
  Truck, Wallet, Waypoints, X, CircleAlert, Search, MapPin, CircleDot,
} from 'lucide-react';
import './styles.css';

const DEMO_NOTICE = 'Demonstration data only — not verified market information.';

const starterBatches = [
  {
    id: 'ORG-TOM-0247', crop: 'Tomatoes', variety: 'Arka Rakshak', quantity: 180, unit: 'kg', grade: 'A', origin: 'Guntur, Andhra Pradesh', farmer: 'Ravi Kumar', harvestDate: '2026-12-28',
    status: 'In transit', stage: 2, farmGate: 18, handling: 24, wholesale: 30, retail: 36, color: 'tomato',
    events: [
      { title: 'Harvest recorded', detail: 'Ravi Kumar · Guntur, Andhra Pradesh', time: 'Dec 28 · 06:40', complete: true, proof: 'Harvest note attached' },
      { title: 'Grade and weight confirmed', detail: 'Aggregation centre · 180 kg · Grade A', time: 'Dec 28 · 09:15', complete: true, proof: 'Weight slip · sample' },
      { title: 'Collected for transport', detail: 'Transporter TRN-0008 accepted custody', time: 'Dec 28 · 12:10', complete: true, proof: 'Handoff accepted' },
      { title: 'Wholesale receipt', detail: 'Awaiting receiver confirmation', time: 'Next step', complete: false, proof: 'Not yet recorded' },
    ],
  },
  {
    id: 'ORG-CHL-0182', crop: 'Green chilli', variety: 'Teja', quantity: 95, unit: 'kg', grade: 'A', origin: 'Vijayawada, Andhra Pradesh', farmer: 'Lakshmi Devi', harvestDate: '2026-12-27',
    status: 'At aggregation', stage: 1, farmGate: 32, handling: 37, wholesale: 44, retail: 52, color: 'chilli',
    events: [
      { title: 'Harvest recorded', detail: 'Lakshmi Devi · Vijayawada, Andhra Pradesh', time: 'Dec 27 · 07:20', complete: true, proof: 'Harvest note attached' },
      { title: 'Grade and weight confirmed', detail: 'Aggregation centre · 95 kg · Grade A', time: 'Dec 27 · 10:05', complete: true, proof: 'Weight slip · sample' },
      { title: 'Transport pickup', detail: 'Awaiting transporter acceptance', time: 'Next step', complete: false, proof: 'Not yet recorded' },
    ],
  },
  {
    id: 'ORG-BAN-0041', crop: 'Banana', variety: 'Nendran', quantity: 240, unit: 'kg', grade: 'Standard', origin: 'Nuzvid, Andhra Pradesh', farmer: 'Suresh Rao', harvestDate: '2026-12-26',
    status: 'Delivered', stage: 4, farmGate: 22, handling: 26, wholesale: 31, retail: 40, color: 'banana',
    events: [
      { title: 'Harvest recorded', detail: 'Suresh Rao · Nuzvid, Andhra Pradesh', time: 'Dec 26 · 06:15', complete: true, proof: 'Harvest note attached' },
      { title: 'Grade and weight confirmed', detail: 'Aggregation centre · 240 kg', time: 'Dec 26 · 08:40', complete: true, proof: 'Weight slip · sample' },
      { title: 'Collected for transport', detail: 'Transporter TRN-0021 accepted custody', time: 'Dec 26 · 11:00', complete: true, proof: 'Handoff accepted' },
      { title: 'Wholesale receipt', detail: 'Buyer confirmed quantity and condition', time: 'Dec 26 · 17:10', complete: true, proof: 'Receiver confirmation' },
    ],
  },
];

const stages = ['Harvest', 'Grading', 'Transport', 'Wholesale', 'Retail'];
const currency = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function App() {
  const [batches, setBatches] = useState(() => {
    try {
      const saved = localStorage.getItem('originledger-batches-v1');
      if (saved) return JSON.parse(saved);
    } catch { /* use demo records when storage is unavailable */ }
    return starterBatches;
  });
  const [selectedId, setSelectedId] = useState(() => new URLSearchParams(window.location.search).get('batch') || 'ORG-TOM-0247');
  const [showCreate, setShowCreate] = useState(false);
  const [showTrace, setShowTrace] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');
  const [created, setCreated] = useState({ crop: '', origin: '', quantity: '', grade: 'A', farmer: '' });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    try { localStorage.setItem('originledger-batches-v1', JSON.stringify(batches)); } catch { /* local storage is optional */ }
  }, [batches]);
  useEffect(() => {
    const found = batches.find((b) => b.id === selectedId);
    if (!found && batches.length) setSelectedId(batches[0].id);
  }, [batches, selectedId]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const selected = batches.find((b) => b.id === selectedId) || batches[0];
  const filteredBatches = useMemo(() => batches.filter((b) => `${b.crop} ${b.id} ${b.origin} ${b.status}`.toLowerCase().includes(query.toLowerCase())), [batches, query]);
  const traceUrl = `${window.location.origin}${window.location.pathname}?batch=${encodeURIComponent(selected?.id || '')}`;

  const scrollTo = (id) => {
    setMobileMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectBatch = (batch) => {
    setSelectedId(batch.id);
    window.history.replaceState({}, '', `${window.location.pathname}?batch=${encodeURIComponent(batch.id)}`);
  };

  const makeBatch = (e) => {
    e.preventDefault();
    if (!created.crop.trim() || !created.origin.trim() || !created.quantity || Number(created.quantity) <= 0 || !created.farmer.trim()) {
      setFormError('Add the crop, origin, a positive quantity and farmer / producer name.');
      return;
    }
    const id = `ORG-${created.crop.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3).padEnd(3, 'X')}-${String(Date.now()).slice(-4)}`;
    const next = {
      id, crop: created.crop.trim(), variety: 'Not specified', quantity: Number(created.quantity), unit: 'kg', grade: created.grade,
      origin: created.origin.trim(), farmer: created.farmer.trim(), harvestDate: new Date().toISOString().slice(0, 10),
      status: 'Draft', stage: 0, farmGate: 0, handling: 0, wholesale: 0, retail: 0, color: 'other',
      events: [{ title: 'Batch draft created', detail: `${created.farmer.trim()} · ${created.origin.trim()}`, time: 'Just now', complete: true, proof: 'Self-reported · demo' }],
    };
    setBatches((prev) => [next, ...prev]);
    setSelectedId(id);
    window.history.replaceState({}, '', `${window.location.pathname}?batch=${encodeURIComponent(id)}`);
    setShowCreate(false);
    setCreated({ crop: '', origin: '', quantity: '', grade: 'A', farmer: '' });
    setFormError('');
    setToast(`Batch ${id} created as a local demo record.`);
    scrollTo('trace-demo');
  };

  const advanceHandoff = () => {
    if (selected.status === 'Draft') {
      setBatches((prev) => prev.map((b) => b.id === selected.id ? { ...b, status: 'At aggregation', stage: 1, events: [...b.events, { title: 'Batch registered', detail: 'Origin and quantity are available for the next custodian', time: 'Just now', complete: true, proof: 'Created in local demo' }] } : b));
      setToast('Batch registered in this browser demo. No external party was notified.');
      return;
    }
    if (selected.status === 'Delivered') {
      setToast('This demo batch is already marked delivered.');
      return;
    }
    const nextStage = Math.min((selected.stage || 0) + 1, 4);
    const statusByStage = ['Draft', 'At aggregation', 'In transit', 'At wholesale', 'Delivered'];
    const titleByStage = ['Harvest recorded', 'Grade and weight confirmed', 'Collected for transport', 'Wholesale receipt', 'Retail receipt'];
    const nextEvent = {
      title: titleByStage[nextStage],
      detail: nextStage === 4 ? 'Retail receiver confirmed receipt · demonstration' : `Next custodian accepted handoff · ${stages[nextStage] || 'Retail'}`,
      time: 'Just now', complete: true, proof: 'Demo confirmation · not independently verified',
    };
    setBatches((prev) => prev.map((b) => {
      if (b.id !== selected.id) return b;
      const hasPendingEvent = b.events.some((event) => !event.complete);
      const events = hasPendingEvent
        ? b.events.map((event) => event.complete ? event : { ...event, ...nextEvent })
        : [...b.events, nextEvent];
      return { ...b, stage: nextStage, status: statusByStage[nextStage], events };
    }));
    setToast('Demo handoff added to the local event history. It is not a verified real-world transfer.');
  };

  const resetDemo = () => {
    setBatches(starterBatches);
    setSelectedId('ORG-TOM-0247');
    window.history.replaceState({}, '', window.location.pathname);
    try { localStorage.removeItem('originledger-batches-v1'); } catch { /* ignore */ }
    setToast('Demo data restored.');
  };

  const exportBatch = () => {
    const blob = new Blob([JSON.stringify(selected, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = `${selected.id}.json`; link.click(); URL.revokeObjectURL(url);
    setToast('Batch JSON downloaded.');
  };

  return (
    <div className="site-shell">
      <div className="announcement"><span className="announcement-dot" /> A concept prototype for a more accountable produce journey <span className="announcement-separator">/</span> <span className="announcement-muted">All records are illustrative</span></div>
      <header className="site-header">
        <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); scrollTo('top'); }} aria-label="OriginLedger home">
          <span className="brand-mark"><span /></span><span className="brand-word">origin<span>ledger</span><small>TRUST IN EVERY TRANSFER</small></span>
        </a>
        <nav className={`main-nav ${mobileMenu ? 'main-nav-open' : ''}`} aria-label="Main navigation">
          <button onClick={() => scrollTo('platform')}>The platform</button>
          <button onClick={() => scrollTo('journey')}>How it works</button>
          <button onClick={() => scrollTo('trust')}>Our principles</button>
          <button className="mobile-nav-demo" onClick={() => scrollTo('trace-demo')}>Explore the demo <ArrowRight size={15} /></button>
        </nav>
        <div className="header-actions">
          <button className="text-button" onClick={() => scrollTo('trace-demo')}>Explore demo <ArrowUpRight size={15} /></button>
          <button className="header-cta" onClick={() => setShowCreate(true)}>Create a batch <Plus size={16} /></button>
        </div>
        <button className="menu-toggle" aria-label={mobileMenu ? 'Close menu' : 'Open menu'} onClick={() => setMobileMenu((v) => !v)}>{mobileMenu ? <X /> : <Menu />}</button>
      </header>

      <main>
        <section className="hero" id="top">
          <div className="hero-grain" />
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-orbit orbit-three" />
          <div className="hero-copy">
            <div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> DIGITAL PROVENANCE FOR FRESH PRODUCE</div>
            <h1>Trust, traced<br />from <em>soil</em> to shelf.</h1>
            <p className="hero-lede">Every crate has a story. OriginLedger gives it a verifiable record—connecting origin, quality, custody and the price path in one considered experience.</p>
            <div className="hero-actions">
              <button className="button button-gold" onClick={() => scrollTo('trace-demo')}>Explore the live demo <ArrowRight size={17} /></button>
              <button className="button button-outline" onClick={() => scrollTo('journey')}>Discover the journey <ChevronDown size={16} /></button>
            </div>
            <div className="hero-note"><ShieldCheck size={16} /><span>Designed for <strong>transparent records</strong>, not unverifiable promises.</span></div>
          </div>
          <div className="hero-art" aria-label="Abstract OriginLedger batch trace visualization">
            <div className="art-halo" /><div className="art-ring ring-a" /><div className="art-ring ring-b" /><div className="art-ring ring-c" />
            <div className="art-center"><span className="brand-mark large"><span /></span><div className="art-center-caption">ORIGIN<br /><b>VERIFIED RECORD</b></div></div>
            <div className="art-node node-farm"><span className="node-icon"><Sprout size={17} /></span><span><small>01 / ORIGIN</small><b>Farm recorded</b></span><span className="node-check"><Check size={12} /></span></div>
            <div className="art-node node-custody"><span className="node-icon"><Truck size={17} /></span><span><small>03 / CUSTODY</small><b>Handoff logged</b></span><span className="node-check"><Check size={12} /></span></div>
            <div className="art-node node-market"><span className="node-icon"><BarChart3 size={17} /></span><span><small>04 / VALUE</small><b>Price path visible</b></span></div>
            <div className="art-bottom"><span className="art-live-dot" /> Batch ORG-TOM-0247 <span className="art-bottom-line" /> DEMO</div>
          </div>
          <div className="hero-footer"><span>BUILT FOR A MORE TRACEABLE SUPPLY CHAIN</span><span className="hero-footer-scroll" onClick={() => scrollTo('platform')}>SCROLL TO EXPLORE <span>↓</span></span></div>
        </section>

        <section className="proof-strip" aria-label="Product principles">
          <div className="proof-item"><span className="proof-icon"><Fingerprint size={18} /></span><div><b>One batch identity</b><small>Origin stays connected</small></div></div>
          <div className="proof-item"><span className="proof-icon"><Waypoints size={18} /></span><div><b>Accountable handoffs</b><small>Sender + receiver</small></div></div>
          <div className="proof-item"><span className="proof-icon"><Wallet size={18} /></span><div><b>Visible price path</b><small>Value, not guesswork</small></div></div>
          <div className="proof-item"><span className="proof-icon"><ShieldCheck size={18} /></span><div><b>Auditable history</b><small>Changes leave a trail</small></div></div>
        </section>

        <section className="section platform-section" id="platform">
          <div className="section-heading section-heading-split">
            <div><div className="eyebrow"><span className="eyebrow-line" /> THE PLATFORM</div><h2>A clearer journey<br />for <em>every</em> hand.</h2></div>
            <p>Supply chains rarely fail for lack of paperwork. They fail when separate records cannot tell one shared story. OriginLedger puts the batch at the centre, then brings the evidence along with it.</p>
          </div>
          <div className="platform-grid">
            <article className="feature-card feature-card-featured">
              <div className="feature-topline"><span>01 / IDENTITY</span><span className="feature-number">I</span></div>
              <div className="feature-illustration identity-visual"><div className="identity-orbit" /><div className="identity-document"><div className="id-seal"><Sprout size={28} /></div><span>ORIGIN RECORD</span><b>ORG-TOM-0247</b><i /><i /><i className="short-line" /></div><span className="visual-chip chip-origin"><MapPin size={12} /> GUNTUR, AP</span><span className="visual-chip chip-crop"><Leaf size={12} /> TOMATOES</span></div>
              <h3>Give every batch an identity.</h3><p>Register a harvest lot with its origin, declared quantity, crop and grade. A batch ID ties the journey together without losing sight of the source.</p>
              <span className="card-link" onClick={() => scrollTo('trace-demo')}>See a batch record <ArrowUpRight size={15} /></span>
            </article>
            <article className="feature-card">
              <div className="feature-topline"><span>02 / CUSTODY</span><span className="feature-number">II</span></div>
              <div className="feature-illustration custody-visual"><div className="custody-path"><span><Sprout size={18} /></span><i /><span><Package size={18} /></span><i /><span><Truck size={18} /></span><i /><span><StoreIcon /></span></div><div className="custody-ticket"><span className="tiny-check"><Check size={11} /></span><b>HANDOFF ACCEPTED</b><small>Sender + receiver</small><small>Recorded in history</small></div></div>
              <h3>Make every handoff count.</h3><p>Each custodian confirms what they send and receive. Disputes and missing proof remain visible instead of disappearing inside a rewritten record.</p>
              <span className="card-link" onClick={() => scrollTo('journey')}>Follow the process <ArrowUpRight size={15} /></span>
            </article>
            <article className="feature-card">
              <div className="feature-topline"><span>03 / VALUE</span><span className="feature-number">III</span></div>
              <div className="feature-illustration value-visual"><div className="value-bars"><span style={{ height: '27%' }} /><span style={{ height: '43%' }} /><span style={{ height: '63%' }} /><span style={{ height: '86%' }} /></div><div className="value-labels"><span>FARM</span><span>HANDLING</span><span>WHOLESALE</span><span>RETAIL</span></div><div className="value-annotation"><ArrowUpRight size={13} /> A visible price path</div></div>
              <h3>Show how value changes.</h3><p>See the declared farm-gate value beside subsequent handling and trade prices. Transparent records support better questions—they do not dictate a fair price by themselves.</p>
              <span className="card-link" onClick={() => scrollTo('trace-demo')}>Explore price trace <ArrowUpRight size={15} /></span>
            </article>
          </div>
        </section>

        <section className="journey-section" id="journey">
          <div className="journey-shell">
            <div className="journey-heading"><div><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> FROM FIELD TO MARKET</div><h2>One journey.<br /><em>No silent gaps.</em></h2></div><p>A shared record is built one event at a time. Every step records who acted, what changed and which evidence supports it.</p></div>
            <div className="journey-steps">
              <div className="journey-line"><span /></div>
              {[
                { n: '01', title: 'Harvest', body: 'Issue a batch ID and record the declared origin.', icon: <Sprout size={19} /> },
                { n: '02', title: 'Grade', body: 'Capture grade, quantity and supporting evidence.', icon: <FileCheck2 size={19} /> },
                { n: '03', title: 'Handoff', body: 'Ask the receiving party to confirm custody.', icon: <Truck size={19} /> },
                { n: '04', title: 'Trade', body: 'Record the agreed price components at transfer.', icon: <Wallet size={19} /> },
                { n: '05', title: 'Trace', body: 'Let buyers inspect the journey through a QR code.', icon: <ScanLine size={19} /> },
              ].map((step) => <div className="journey-step" key={step.n}><div className="journey-step-icon">{step.icon}</div><span className="journey-step-number">{step.n}</span><h3>{step.title}</h3><p>{step.body}</p></div>)}
            </div>
            <div className="journey-caption"><span className="caption-mark">↳</span><p><strong>Integrity principle.</strong> A digital ledger makes recorded events easier to audit; it cannot independently prove that an unverified physical-world claim is true.</p></div>
          </div>
        </section>

        <section className="section demo-section" id="trace-demo">
          <div className="section-heading section-heading-split demo-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> INTERACTIVE EXPERIENCE</div><h2>Open the <em>ledger.</em></h2></div>
            <div className="demo-intro"><p>Select a sample batch to explore its custody events, declared price path and QR passport. Create a batch or advance a handoff to try the flow.</p><span className="demo-sample-label"><CircleAlert size={14} /> {DEMO_NOTICE}</span></div>
          </div>
          <div className="demo-workspace">
            <aside className="batch-sidebar">
              <div className="sidebar-header"><div><span className="sidebar-kicker">WORKSPACE / 01</span><h3>Batch records</h3></div><button className="icon-button" aria-label="Create batch" onClick={() => setShowCreate(true)}><Plus size={17} /></button></div>
              <div className="batch-search"><Search size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search batch or origin" aria-label="Search batch or origin" /></div>
              <div className="batch-list">
                {filteredBatches.map((batch) => <button className={`batch-list-item ${batch.id === selectedId ? 'batch-item-active' : ''}`} key={batch.id} onClick={() => selectBatch(batch)}>
                  <span className={`crop-thumb crop-${batch.color}`}><CropIllustration crop={batch.crop} /></span>
                  <span className="batch-list-copy"><b>{batch.crop}</b><small>{batch.id}</small><span className={`status status-${statusClass(batch.status)}`}><span />{batch.status}</span></span>
                  <ChevronRight size={16} className="batch-chevron" />
                </button>)}
                {!filteredBatches.length && <div className="empty-search">No matching batches.<br />Try another crop or ID.</div>}
              </div>
              <button className="new-batch-link" onClick={() => setShowCreate(true)}><Plus size={16} /> Register a new batch</button>
              <button className="reset-demo" onClick={resetDemo}><RefreshCw size={13} /> Reset demo records</button>
            </aside>

            {selected && <div className="batch-detail">
              <div className="detail-topbar"><div className="breadcrumb"><span>Records</span><ChevronRight size={12} /><span>{selected.id}</span></div><div className="detail-actions"><span className="demo-chip">DEMO RECORD</span><button className="icon-button icon-button-light" onClick={exportBatch} aria-label="Export selected batch JSON" title="Export batch JSON"><Download size={16} /></button></div></div>
              <div className="detail-hero">
                <div className={`detail-crop-visual crop-${selected.color}`}><CropIllustration crop={selected.crop} large /></div>
                <div className="detail-title"><div className="detail-code">BATCH PASSPORT <span>·</span> {selected.id}</div><h3>{selected.crop}</h3><p>{selected.origin}</p><div className="detail-tags"><span><Package size={13} /> {selected.quantity} {selected.unit}</span><span><BadgeCheck size={13} /> Grade {selected.grade}</span><span><Clock3 size={13} /> Harvest {prettyDate(selected.harvestDate)}</span></div></div>
                <div className="detail-status"><span className={`status status-${statusClass(selected.status)}`}><span />{selected.status}</span><small>Current state</small></div>
              </div>
              <div className="detail-progress"><div className="progress-track"><span style={{ width: `${Math.max(4, (selected.stage || 0) / 4 * 100)}%` }} /></div><div className="progress-steps">{stages.map((stage, i) => <span key={stage} className={(selected.stage || 0) >= i ? 'progress-complete' : ''}>{stage}</span>)}</div></div>

              <div className="detail-columns">
                <div className="detail-main-column">
                  <div className="panel-heading"><div><span className="panel-kicker">EVENT HISTORY</span><h4>Chain of custody</h4></div><span className="event-count">{selected.events.filter((e) => e.complete).length} recorded</span></div>
                  <div className="timeline">
                    {selected.events.map((event, i) => <div className={`timeline-event ${event.complete ? 'event-complete' : 'event-pending'}`} key={`${event.title}-${i}`}>
                      <span className="timeline-marker">{event.complete ? <Check size={12} /> : <Clock3 size={12} />}</span>
                      <div className="timeline-content"><div className="timeline-heading"><b>{event.title}</b><span>{event.time}</span></div><p>{event.detail}</p><small><FileText size={12} /> {event.proof}</small></div>
                    </div>)}
                  </div>
                  <div className="handoff-action"><div className="handoff-action-icon"><Waypoints size={18} /></div><div><b>{selected.status === 'Delivered' ? 'Journey completed' : selected.status === 'Draft' ? 'Ready to register' : 'Next custody event'}</b><p>{selected.status === 'Delivered' ? 'This sample has reached the final recorded stage.' : 'Advance the demo to simulate the next handoff.'}</p></div><button className="button button-dark-small" onClick={advanceHandoff}>{selected.status === 'Delivered' ? 'Completed' : selected.status === 'Draft' ? 'Register batch' : 'Confirm handoff'} {selected.status !== 'Delivered' && <ArrowRight size={14} />}</button></div>
                </div>

                <div className="detail-side-column">
                  <div className="price-panel"><div className="panel-heading"><div><span className="panel-kicker">COMMERCIAL HISTORY</span><h4>Declared price path</h4></div><Wallet size={18} className="panel-icon" /></div>
                    {selected.farmGate > 0 ? <>
                      <div className="price-row"><span>Farm gate</span><b>{currency(selected.farmGate)}<small> / kg</small></b></div>
                      <div className="price-row"><span>After handling</span><b>{currency(selected.handling)}<small> / kg</small></b></div>
                      <div className="price-row"><span>Wholesale</span><b>{currency(selected.wholesale)}<small> / kg</small></b></div>
                      <div className="price-row price-row-final"><span>Retail</span><b>{currency(selected.retail)}<small> / kg</small></b></div>
                      <div className="price-callout"><ArrowUpRight size={14} /><span>Farm-to-retail difference</span><b>{currency(selected.retail - selected.farmGate)}/kg</b></div>
                    </> : <div className="price-empty"><Wallet size={22} /><b>No prices recorded</b><span>Add agreed values as the batch moves through custody.</span></div>}
                    <p className="price-disclaimer">Illustrative declared values. Not a quote, market benchmark or independent valuation.</p>
                  </div>
                  <div className="qr-panel"><div className="qr-panel-copy"><span className="panel-kicker">PUBLIC VIEW</span><h4>Scan the passport.</h4><p>A buyer-friendly summary of the batch journey.</p><button className="inline-link" onClick={() => setShowTrace(true)}>Open trace view <ArrowUpRight size={14} /></button></div><div className="qr-code-frame"><QRCodeSVG value={traceUrl} size={104} bgColor="#fffdf7" fgColor="#0b211a" level="M" includeMargin={false} /><span>SCAN TO TRACE</span></div></div>
                </div>
              </div>
              <div className="record-integrity-note"><ShieldCheck size={17} /><p><b>Record integrity:</b> this is a client-side prototype. Changes are saved only in this browser and are not signatures, blockchain transactions or verified physical handoffs.</p></div>
            </div>}
          </div>
        </section>

        <section className="trust-section" id="trust">
          <div className="trust-grid"><div className="trust-copy"><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> TRUST BY DESIGN</div><h2>Honest about<br />what is <em>known.</em></h2><p>Traceability is strongest when it distinguishes proof from assertion. OriginLedger is designed to show what was recorded, who confirmed it, what evidence exists—and where confidence is still incomplete.</p><button className="button button-gold" onClick={() => scrollTo('trace-demo')}>Inspect a sample record <ArrowRight size={16} /></button></div>
            <div className="trust-principles">
              <div className="trust-principle"><span className="principle-icon"><LockKeyhole size={18} /></span><div><h3>Privacy by default</h3><p>Keep personal details and private commercial terms off the public passport.</p></div><span className="principle-index">01</span></div>
              <div className="trust-principle"><span className="principle-icon"><Fingerprint size={18} /></span><div><h3>Provenance with context</h3><p>Mark whether a field is self-reported, documented or independently checked.</p></div><span className="principle-index">02</span></div>
              <div className="trust-principle"><span className="principle-icon"><CircleAlert size={18} /></span><div><h3>Disputes remain visible</h3><p>Corrections should create a new event with a reason, not erase the original.</p></div><span className="principle-index">03</span></div>
              <div className="trust-principle"><span className="principle-icon"><Globe2 size={18} /></span><div><h3>Low-friction participation</h3><p>Capture offline, sync later, and keep each role's workflow lightweight.</p></div><span className="principle-index">04</span></div>
            </div>
          </div>
          <div className="trust-bottom"><span className="trust-bottom-mark"><CircleHelp size={15} /></span><span>Blockchain is optional infrastructure, not a substitute for trustworthy source data.</span><span className="trust-bottom-rule" /></div>
        </section>

        <section className="closing-section"><div className="closing-mark"><span className="brand-mark large"><span /></span></div><div className="eyebrow"><span className="eyebrow-line" /> START WITH ONE REAL JOURNEY</div><h2>Better records.<br /><em>Better questions.</em></h2><p>Start with one crop cluster, capture a few real handoffs, and measure whether each batch becomes easier to verify from farm gate to retail.</p><div className="closing-actions"><button className="button button-dark" onClick={() => setShowCreate(true)}>Create a sample batch <Plus size={16} /></button><button className="button button-paper" onClick={() => scrollTo('trace-demo')}>Return to the ledger <ArrowRight size={16} /></button></div></section>
      </main>

      <footer className="site-footer"><a className="brand footer-brand" href="#top" onClick={(e) => { e.preventDefault(); scrollTo('top'); }}><span className="brand-mark"><span /></span><span className="brand-word">origin<span>ledger</span><small>TRUST IN EVERY TRANSFER</small></span></a><p>OriginLedger <span>·</span> Concept prototype for Showdownn × Mukti, NIT Durgapur</p><div className="footer-right"><span>BUILT AROUND TRACEABILITY</span><button onClick={() => scrollTo('top')} aria-label="Back to top"><ArrowUpRight size={17} /></button></div></footer>

      {showCreate && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowCreate(false); }}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="create-title"><div className="modal-header"><div><span className="panel-kicker">BATCH REGISTRATION / DEMO</span><h3 id="create-title">Give a harvest a record.</h3><p>These fields create a local sample record in this browser.</p></div><button className="icon-button" onClick={() => setShowCreate(false)} aria-label="Close create batch dialog"><X size={17} /></button></div><form onSubmit={makeBatch} className="create-form"><label>Crop or produce<input autoFocus placeholder="e.g. Tomatoes" value={created.crop} onChange={(e) => setCreated({ ...created, crop: e.target.value })} /></label><label>Origin / village / mandal<input placeholder="e.g. Guntur, Andhra Pradesh" value={created.origin} onChange={(e) => setCreated({ ...created, origin: e.target.value })} /></label><div className="form-row"><label>Quantity (kg)<input inputMode="decimal" type="number" min="0.1" step="0.1" placeholder="180" value={created.quantity} onChange={(e) => setCreated({ ...created, quantity: e.target.value })} /></label><label>Declared grade<select value={created.grade} onChange={(e) => setCreated({ ...created, grade: e.target.value })}><option>A</option><option>B</option><option>Standard</option><option>Unverified</option></select></label></div><label>Farmer / producer<input placeholder="Producer or group name" value={created.farmer} onChange={(e) => setCreated({ ...created, farmer: e.target.value })} /></label>{formError && <div className="form-error"><CircleAlert size={15} />{formError}</div>}<div className="modal-note"><ShieldCheck size={17} /><span>Sample data only. No farmer, transporter or buyer will be contacted.</span></div><div className="modal-actions"><button type="button" className="button button-paper" onClick={() => setShowCreate(false)}>Cancel</button><button type="submit" className="button button-dark">Create local batch <ArrowRight size={15} /></button></div></form></div></div>}

      {showTrace && selected && <div className="modal-backdrop trace-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowTrace(false); }}><div className="trace-modal" role="dialog" aria-modal="true" aria-labelledby="trace-title"><div className="trace-modal-head"><div className="trace-modal-logo"><span className="brand-mark"><span /></span><span className="brand-word">origin<span>ledger</span><small>PUBLIC BATCH PASSPORT</small></span></div><button className="icon-button" onClick={() => setShowTrace(false)} aria-label="Close public trace view"><X size={17} /></button></div><div className="trace-public-body"><span className="panel-kicker">{selected.id} / PUBLIC VIEW</span><h3 id="trace-title">{selected.crop}</h3><p className="trace-origin"><MapPin size={14} /> {selected.origin}</p><div className="trace-summary-grid"><div><small>DECLARED QUANTITY</small><b>{selected.quantity} {selected.unit}</b></div><div><small>DECLARED GRADE</small><b>{selected.grade}</b></div><div><small>HARVEST DATE</small><b>{prettyDate(selected.harvestDate)}</b></div></div><div className="trace-price-box"><span className="panel-kicker">ILLUSTRATIVE PRICE PATH</span>{selected.farmGate > 0 ? <div className="trace-price-list">{[['Farm gate',selected.farmGate],['Handling',selected.handling],['Wholesale',selected.wholesale],['Retail',selected.retail]].map(([k,v]) => <div key={k}><span>{k}</span><b>{currency(v)} / kg</b></div>)}</div> : <p>No price values have been recorded for this batch.</p>}</div><div className="trace-public-events"><span className="panel-kicker">CUSTODY HISTORY</span>{selected.events.map((event,i) => <div className="public-event" key={`${event.title}-${i}`}><span className={event.complete ? 'public-event-dot done' : 'public-event-dot'}>{event.complete && <Check size={10} />}</span><div><b>{event.title}</b><p>{event.detail}</p><small>{event.time} · {event.proof}</small></div></div>)}</div><div className="trace-disclaimer"><ShieldCheck size={16} /> Published fields are sample data. Independent verification is not implied by this page.</div></div><div className="trace-modal-footer"><span>ORIGINLEDGER / TRACEABILITY CONCEPT</span><button className="inline-link" onClick={exportBatch}>Export record <Download size={13} /></button></div></div></div>}

      {toast && <div className="toast" role="status"><CheckCircle2 size={17} /><span>{toast}</span><button onClick={() => setToast('')} aria-label="Dismiss notification"><X size={14} /></button></div>}
    </div>
  );
}

function StoreIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10h18l-2-6H5l-2 6Z"/><path d="M5 10v10h14V10M9 20v-6h6v6M3 10c0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0"/></svg>;
}

function CropIllustration({ crop, large = false }) {
  const c = crop.toLowerCase();
  if (c.includes('tomato')) return <svg viewBox="0 0 100 100" className={large ? 'crop-art crop-art-large' : 'crop-art'} aria-hidden="true"><ellipse cx="51" cy="79" rx="30" ry="8" fill="#163b2b" opacity=".1"/><path d="M48 27C38 13 20 22 19 37c-1 14 11 28 29 28 19 0 33-14 32-29C78 20 59 15 48 27Z" fill="#bd4b35"/><path d="M49 29c-3-8-12-10-18-5l11 8-19 0c4 7 13 6 20 1l-7 13c10-3 13-11 13-17Z" fill="#426b40"/><path d="M49 30c4-9 15-12 21-6l-13 10 18-2c-3 9-15 9-23 1l5 14c-10-4-11-12-8-17Z" fill="#547a45"/><path d="M35 34c-5 9-4 22 3 27" fill="none" stroke="#e98768" strokeWidth="3" strokeLinecap="round" opacity=".6"/></svg>;
  if (c.includes('chilli')) return <svg viewBox="0 0 100 100" className={large ? 'crop-art crop-art-large' : 'crop-art'} aria-hidden="true"><ellipse cx="51" cy="78" rx="32" ry="8" fill="#163b2b" opacity=".1"/><path d="M21 29C33 19 50 27 61 35c12 9 10 22-4 31C43 82 26 76 26 61c0-11 13-18 23-17-11-7-21-12-28-6Z" fill="#477b45"/><path d="M63 33c10 0 14-7 12-14 7 8 5 17-5 22" fill="#426b40"/><path d="M30 45c7 4 14 4 20 1" fill="none" stroke="#86b56e" strokeWidth="3" strokeLinecap="round"/></svg>;
  if (c.includes('banana')) return <svg viewBox="0 0 100 100" className={large ? 'crop-art crop-art-large' : 'crop-art'} aria-hidden="true"><ellipse cx="51" cy="78" rx="31" ry="8" fill="#163b2b" opacity=".1"/><path d="M23 27c14 28 30 42 48 35 6-2 11-7 14-13-3 19-17 31-34 28C33 74 19 49 18 32Z" fill="#d9aa42"/><path d="M25 25c10 23 26 35 43 32 9-2 14-8 17-15-1 13-11 24-24 26-19 3-37-15-40-39Z" fill="#edc957"/><path d="M23 25l4-2M81 51l5-2" stroke="#8b6926" strokeWidth="4" strokeLinecap="round"/></svg>;
  return <svg viewBox="0 0 100 100" className={large ? 'crop-art crop-art-large' : 'crop-art'} aria-hidden="true"><ellipse cx="51" cy="78" rx="31" ry="8" fill="#163b2b" opacity=".1"/><path d="M20 62c1-26 19-44 40-38 21 6 26 34 13 49-12 13-44 11-53-11Z" fill="#64834f"/><path d="M34 55c12-20 31-17 39-3-11 17-26 23-39 3Z" fill="#8eaa67"/><path d="M45 45c0 12 2 19 10 24" stroke="#d6dbad" strokeWidth="2.5" fill="none" strokeLinecap="round"/></svg>;
}

function statusClass(status) {
  if (status === 'Delivered') return 'delivered';
  if (status === 'In transit') return 'transit';
  if (status === 'Draft') return 'draft';
  if (status === 'At wholesale') return 'wholesale';
  return 'aggregation';
}

function prettyDate(value) {
  if (!value) return '—';
  try { return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return value; }
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);

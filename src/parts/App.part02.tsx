                  <button className="generate-button" onClick={() => doGenerate()} disabled={pending}><Sparkles size={17} /> Generate specimen <kbd>G</kbd></button>
                  <button className="secondary-button surprise" onClick={doBlind} disabled={pending}><Dices size={16} /> Surprise me <kbd>B</kbd></button>
                </div>
              </>
            ) : (
              <div className="atlas-panel">
                <div className="atlas-search">
                  <label className="search-box"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${SPECIES.length} reference species…`} aria-label="Search the atlas" />{q && <button className="icon-button" aria-label="Clear search" onClick={() => setQ('')}><X size={14} /></button>}</label>
                  <label className="migrate-label atlas-filter"><Layers3 size={15} /><select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Atlas species group">{['All', ...GROUPS].map((g) => <option key={g} value={g}>{g === 'All' ? 'All taxonomic groups' : g}</option>)}</select></label>
                  <div className="section-heading atlas-count"><h2 className="section-label"><Fish size={15} /> Reference atlas</h2><span className="mono muted">{filtered.length} results</span></div>
                </div>
                <div className="atlas-results scroll-area">
                  {filtered.map((s) => (
                    <button key={s.id} type="button" className={`specimen-row ${sp.id === s.id ? 'selected' : ''}`} onClick={() => doAtlas(s)}>
                      <RefImg id={s.id} thumb alt="" className="atlas-thumb" /><span><strong>{s.name}</strong><small><i>{s.sci}</i></small></span><ChevronRight size={13} />
                    </button>
                  ))}
                  {filtered.length === 0 && <p className="empty-state">No species match your search.</p>}
                </div>
              </div>
            )}
          </aside>
        )}
        <main className="stage" aria-label="3D specimen viewer" aria-busy={pending} data-upright={!!sp.horse && !isSeadragon(sp.horse) && view !== 'top' && view !== 'below'}>
          <div className="water-photo" style={{ opacity: photo ? 1 : 0.22 }} />
          <div className="water-tone" style={{ backgroundImage: backdrop, opacity: photo ? 0.14 : 0.7 }} />
          <div className="water-vignette" />
          <Viewer species={sp} seed={fish.seed} gape={gape} autoFeed={autoFeed} swim={swim} speed={speed} view={view} viewNonce={viewNonce} cameraAction={cameraAction} strike={strike} wire={wire} fins={fins} eyes={eyes} breathe={breathe} amb={H.amb} magic={magic} onBuilt={(a) => { setPending(false); setMaxJaw(a); }} />
          <div className="magic-flash" key={`f${magic.nonce}`} data-tier={magic.tier} style={{ '--tier': magic.color } as CSSProperties} aria-hidden="true" />
          {UI && (
            <>
              <div className="stage-top">
                <div className="stage-chips">
                  <div className="viewport-label"><Box size={15} /> <span>3D Viewport</span></div>
                  <button className="codex-chip" title="Evolutionary bauplans discovered across your expeditions" onClick={() => { setTab('gen'); setList(true); }}><Dna size={13} /> Bauplans <b>{codex.length}</b><span>/{totalPlans}</span></button>
                  <button className="sound-chip" aria-label={sound ? 'Mute discovery chimes' : 'Play discovery chimes'} aria-pressed={sound} title={sound ? 'Mute discovery chimes' : 'Play discovery chimes'} onClick={() => setSound((v) => { try { localStorage.setItem('ig-sound', v ? '0' : '1'); } catch { /* private mode */ } return !v; })}>{sound ? <Volume2 size={14} /> : <VolumeX size={14} />}</button>
                </div>
                <nav className="view-tabs" aria-label="Camera views">{VIEWS.map(([id, label]) => <button key={id} aria-pressed={view === id} onClick={() => { setView(id); setViewNonce((n) => n + 1); }}>{label}</button>)}</nav>
              </div>
              <div className="specimen-title" aria-live="polite">
                {!fish.real && <div className="discovery-badge" key={`b${magic.nonce}`} data-tier={magic.tier} style={{ '--tier': magic.color } as CSSProperties}><Sparkles size={12} /> <span>{magic.label}</span></div>}
                <div className="specimen-kicker"><span className="live-dot" /> <span>{fish.real ? 'Living reference collection' : `${specLabel} specimen`}</span><span className="title-line" /></div>
                <h1 key={`t${magic.nonce}`} aria-label={fish.common} className="title-reveal" style={{ '--tier': magic.color } as CSSProperties}>{(() => {
                  let idx = 0;
                  return fish.common.split(' ').flatMap((word, wi, arr) => {
                    const node = (
                      <b key={`w${wi}`} style={{ display: 'inline-block', whiteSpace: 'nowrap', fontWeight: 'inherit' }}>
                        {word.split('').map((ch) => {
                          const k = idx++;
                          return <span key={k} style={{ animationDelay: `${0.18 + Math.min(k * 0.02, 0.5)}s` }}>{ch}</span>;
                        })}
                      </b>
                    );
                    return wi < arr.length - 1 ? [node, ' '] : [node];
                  });
                })()}</h1>
                <div className="specimen-sci"><i>{fish.latin}</i><span /><span className="habitat-name">{H.name}</span></div>
                {(view === 'gills' || view === 'tail') && <button className="detail-return" onClick={() => inspect('three')}><ChevronRight size={13} /> {view === 'gills' ? 'Gill detail' : 'Caudal detail'} <span>Return to specimen</span></button>}
              </div>
              {pending && <div className="build-status" role="status"><span /> Synthesising anatomy</div>}
              <div className="stage-reticle" aria-hidden="true"><span>SURFACE</span><div /><span>{depthLabel(H.depth[1])}</span></div>
              <div className="camera-buttons" aria-label="Camera tools">
                <button className="icon-button" title="Zoom in" aria-label="Zoom in" onClick={() => camera('in')}><Plus size={17} /></button>
                <button className="icon-button" title="Zoom out" aria-label="Zoom out" onClick={() => camera('out')}><Minus size={17} /></button>
                <button className="icon-button reset-button" title="Reset view (R)" aria-label="Reset view" onClick={() => camera('fit')}><Crosshair size={16} /></button>
              </div>
              <div className="stage-bottom">
                <div className="stage-hints"><span><Mouse size={14} /> Drag to orbit <b>·</b> Scroll to zoom</span><span className="mono stage-seed">SEED {fish.seed.toString(10).padStart(5, '0')}</span></div>
                <section className="motion-deck" aria-label="Animation and anatomy controls">
                  <div className="motion-heading"><h2 className="section-label"><SlidersHorizontal size={16} /> Anatomy &amp; motion</h2><button className="strike-button" type="button" title={sp.horse ? 'Suction feeding pulse (Space)' : 'Trigger a single feeding strike (Space)'} disabled={maxJaw <= 0} onClick={fire}><Zap size={14} /> {sp.horse ? 'Trigger suction' : 'Trigger strike'}</button></div>
                  <div className="motion-grid">
                    <Slider label={sp.horse ? 'Suction opening' : 'Jaw opening'} value={gape} step={0.01} display={sp.horse ? `${Math.round(gape * 100)}%` : `${Math.round(gape * maxJaw)}°`} onChange={(v) => { setGape(v); setAutoFeed(false); }} kind="jaw-slider" disabled={maxJaw <= 0} />
                    <Slider label="Swim speed" value={speed} step={0.05} min={0.25} max={2} display={`${speed.toFixed(2).replace(/0$/, '')}×`} onChange={setSpeed} />
                    <div className="switches">
                      <Toggle label="Swim" on={swim} set={setSwim} />
                      <Toggle label="Fin motion" on={fins} set={setFins} />
                      <Toggle label="Breathing" on={breathe} set={setBreathe} />
                      <Toggle label="Eye tracking" on={eyes} set={setEyes} />
                      <Toggle label="Auto feed" on={autoFeed} set={(v) => { if (v) setGape(0); setAutoFeed(v); }} />
                      <Toggle label="Mesh" on={wire} set={setWire} />
                    </div>
                  </div>
                </section>
              </div>
            </>
          )}
        </main>
        {UI && panel && <aside className="field-panel" aria-label="Field guide"><FieldGuide fish={fish} census={census} onPick={pickFish} onRecensus={() => setCensusSeed((n) => n + 1)} onClose={() => setPanel(false)} onInspect={inspect} view={view} /></aside>}
      </div>
      {UI && <footer className="lab-footer"><span><Activity size={13} /> {pending ? 'Building geometry' : 'Live simulation'}</span><span className="footer-spec">{NICHE_INFO[fish.niche].name} <i /> {fish.clade ?? LINEAGES[fish.lineage].name}</span><button onClick={() => setHelp(true)}><Keyboard size={15} /> Shortcuts <ArrowDownRight size={12} /></button></footer>}
      {help && <Help close={() => setHelp(false)} />}
    </div>
  );
}

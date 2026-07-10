import { useState, useRef, useEffect } from 'react'

function DirectionToggle({ dir, onChange, disabled }) {
    return (
        <div className="srt-dir-toggle">
            <button
                type="button"
                className={`srt-dir-btn ${dir === 'asc' ? 'srt-dir-active' : ''}`}
                disabled={disabled}
                onClick={() => onChange('asc')}
                title="Ascending"
            >
                <i className="bi bi-sort-alpha-down"></i> Asc
            </button>
            <button
                type="button"
                className={`srt-dir-btn ${dir === 'desc' ? 'srt-dir-active' : ''}`}
                disabled={disabled}
                onClick={() => onChange('desc')}
                title="Descending"
            >
                <i className="bi bi-sort-alpha-down-alt"></i> Desc
            </button>
        </div>
    )
}

function SortOptions({
    columns,
    categoryColumnName,
    primaryDir,
    onPrimaryDirChange,
    secondary,
    onSecondaryChange,
    tertiary,
    onTertiaryChange,
    onReset
}) {
    const [open, setOpen] = useState(false)
    const ref = useRef(null)

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const activeCount = 1 + (secondary.column ? 1 : 0) + (tertiary.column ? 1 : 0)
    const secondaryOptions = columns
    const tertiaryOptions = columns.filter(c => c !== secondary.column)

    const handleSecondarySelect = (value) => {
        onSecondaryChange({ column: value, dir: value ? secondary.dir : 'asc' })
        if (!value) {
            onTertiaryChange({ column: '', dir: 'asc' })
        } else if (tertiary.column === value) {
            onTertiaryChange({ column: '', dir: 'asc' })
        }
    }

    const handleTertiarySelect = (value) => {
        onTertiaryChange({ column: value, dir: value ? tertiary.dir : 'asc' })
    }

    return (
        <div className="srt-wrap" ref={ref}>
            <button
                className="btn btn-outline-dark"
                type="button"
                onClick={() => setOpen(!open)}
            >
                <i className="bi bi-sort-down me-2"></i>
                Sort ({activeCount}/3)
                <i className={`bi bi-chevron-${open ? 'up' : 'down'} ms-2`}></i>
            </button>

            {open && (
                <div className="srt-panel shadow">
                    <div className="srt-panel-title-bar">
                        <span>
                            <i className="bi bi-sort-down me-2"></i>
                            Sort Order <span className="srt-badge">up to 3 criteria</span>
                        </span>
                        <button type="button" className="srt-reset-btn" onClick={onReset}>
                            <i className="bi bi-arrow-counterclockwise me-1"></i> Reset
                        </button>
                    </div>

                    <div className="srt-body">
                        {/* Primary - fixed to heading/category column */}
                        <div className="srt-row srt-row-primary">
                            <div className="srt-step">1</div>
                            <div className="srt-row-main">
                                <div className="srt-row-label">
                                    Primary Sort <span className="srt-fixed-tag">Fixed — Heading</span>
                                </div>
                                <div className="srt-row-value">
                                    {categoryColumnName || '(no heading selected)'}
                                </div>
                            </div>
                            <DirectionToggle dir={primaryDir} onChange={onPrimaryDirChange} />
                        </div>

                        {/* Secondary */}
                        <div className="srt-row">
                            <div className="srt-step">2</div>
                            <div className="srt-row-main">
                                <div className="srt-row-label">Secondary Sort</div>
                                <select
                                    className="srt-select"
                                    value={secondary.column}
                                    onChange={(e) => handleSecondarySelect(e.target.value)}
                                >
                                    <option value="">-- None --</option>
                                    {secondaryOptions.map((col, idx) => (
                                        <option key={idx} value={col}>{col || `(Column ${idx + 1})`}</option>
                                    ))}
                                </select>
                            </div>
                            <DirectionToggle
                                dir={secondary.dir}
                                onChange={(d) => onSecondaryChange({ ...secondary, dir: d })}
                                disabled={!secondary.column}
                            />
                        </div>

                        {/* Tertiary */}
                        <div className="srt-row">
                            <div className="srt-step">3</div>
                            <div className="srt-row-main">
                                <div className="srt-row-label">Tertiary Sort</div>
                                <select
                                    className="srt-select"
                                    value={tertiary.column}
                                    disabled={!secondary.column}
                                    onChange={(e) => handleTertiarySelect(e.target.value)}
                                >
                                    <option value="">-- None --</option>
                                    {tertiaryOptions.map((col, idx) => (
                                        <option key={idx} value={col}>{col || `(Column ${idx + 1})`}</option>
                                    ))}
                                </select>
                            </div>
                            <DirectionToggle
                                dir={tertiary.dir}
                                onChange={(d) => onTertiaryChange({ ...tertiary, dir: d })}
                                disabled={!tertiary.column}
                            />
                        </div>

                        {!secondary.column && (
                            <div className="srt-hint">
                                <i className="bi bi-info-circle me-1"></i>
                                Pick a Secondary Sort column to enable Tertiary Sort.
                            </div>
                        )}
                    </div>
                </div>
            )}

            <style>{`
                .srt-wrap {
                    position: relative;
                    display: inline-block;
                }

                .srt-panel {
                    position: absolute;
                    top: calc(100% + 6px);
                    left: 0;
                    z-index: 2000;
                    background: #ffffff;
                    border: 1px solid #dee2e6;
                    border-radius: 12px;
                    min-width: 380px;
                    max-width: 420px;
                    overflow: hidden;
                }

                .srt-panel-title-bar {
                    background: linear-gradient(135deg, #0d6efd, #0a58ca);
                    color: #ffffff;
                    padding: 12px 16px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    font-weight: 700;
                    font-size: 0.95rem;
                }

                .srt-badge {
                    background: rgba(255,255,255,0.22);
                    border-radius: 20px;
                    padding: 2px 10px;
                    font-size: 0.7rem;
                    font-weight: 600;
                    margin-left: 8px;
                }

                .srt-reset-btn {
                    background: rgba(255,255,255,0.15);
                    border: 1px solid rgba(255,255,255,0.4);
                    color: #ffffff;
                    border-radius: 6px;
                    padding: 4px 10px;
                    font-size: 0.78rem;
                    font-weight: 600;
                }

                .srt-reset-btn:hover {
                    background: rgba(255,255,255,0.28);
                }

                .srt-body {
                    padding: 14px 16px 16px 16px;
                }

                .srt-row {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 10px;
                    border-radius: 10px;
                    margin-bottom: 10px;
                    background: #f8f9fb;
                    border: 1px solid #eef0f3;
                }

                .srt-row-primary {
                    background: #eaf2ff;
                    border: 1px solid #cfe1ff;
                }

                .srt-step {
                    flex: 0 0 26px;
                    width: 26px;
                    height: 26px;
                    border-radius: 50%;
                    background: #0d6efd;
                    color: #ffffff;
                    font-weight: 700;
                    font-size: 0.82rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .srt-row-main {
                    flex: 1 1 auto;
                    min-width: 0;
                }

                .srt-row-label {
                    font-size: 0.78rem;
                    font-weight: 700;
                    color: #495057;
                    text-transform: uppercase;
                    letter-spacing: 0.03em;
                    margin-bottom: 4px;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }

                .srt-fixed-tag {
                    background: #0d6efd;
                    color: #ffffff;
                    border-radius: 20px;
                    padding: 1px 8px;
                    font-size: 0.62rem;
                    text-transform: none;
                    letter-spacing: normal;
                    font-weight: 700;
                }

                .srt-row-value {
                    font-weight: 700;
                    font-size: 0.95rem;
                    color: #1f4e79;
                }

                .srt-select {
                    width: 100%;
                    font-size: 0.9rem;
                    padding: 6px 8px;
                    border-radius: 6px;
                    border: 1px solid #ced4da;
                    background: #ffffff;
                }

                .srt-select:disabled {
                    background: #e9ecef;
                    color: #adb5bd;
                }

                .srt-dir-toggle {
                    flex: 0 0 auto;
                    display: flex;
                    border: 1px solid #ced4da;
                    border-radius: 6px;
                    overflow: hidden;
                }

                .srt-dir-btn {
                    background: #ffffff;
                    border: none;
                    padding: 6px 8px;
                    font-size: 0.76rem;
                    font-weight: 600;
                    color: #495057;
                    white-space: nowrap;
                }

                .srt-dir-btn:not(:last-child) {
                    border-right: 1px solid #ced4da;
                }

                .srt-dir-btn:disabled {
                    color: #ced4da;
                    cursor: not-allowed;
                }

                .srt-dir-active {
                    background: #0d6efd;
                    color: #ffffff;
                }

                .srt-hint {
                    font-size: 0.78rem;
                    color: #6c757d;
                    padding: 4px 2px 0 2px;
                }
            `}</style>
        </div>
    )
}

export default SortOptions
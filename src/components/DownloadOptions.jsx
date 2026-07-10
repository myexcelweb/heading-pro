import { useState, useRef, useEffect } from 'react'

const OPTIONS = [
    {
        group: 'Excel',
        items: [
            {
                mode: 'single-file-single-sheet',
                icon: 'bi-file-earmark-spreadsheet text-success',
                title: 'Single Excel File, Single Sheet',
                desc: 'All headings stacked in one sheet'
            },
            {
                mode: 'single-file-multi-sheet',
                icon: 'bi-file-earmark-spreadsheet text-primary',
                title: 'Single Excel File, Separate Sheets',
                desc: 'One sheet per heading, all in one file'
            },
            {
                mode: 'separate-files',
                icon: 'bi-file-earmark-zip text-warning',
                title: 'Separate Excel Files',
                desc: 'One .xlsx per heading, delivered as a .zip'
            }
        ]
    },
    {
        group: 'PDF',
        items: [
            {
                mode: 'pdf-single',
                icon: 'bi-file-earmark-pdf text-danger',
                title: 'Single PDF File',
                desc: 'All headings in one PDF, one after another'
            },
            {
                mode: 'pdf-zip',
                icon: 'bi-file-earmark-zip text-danger',
                title: 'Separate PDF Files',
                desc: 'One .pdf per heading, delivered as a .zip'
            }
        ]
    }
]

function DownloadOptions({ onDownload, size = '' }) {
    const [open, setOpen] = useState(false)
    const [busy, setBusy] = useState(false)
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

    const handleSelect = async (mode) => {
        setOpen(false)
        setBusy(true)
        try {
            await onDownload(mode)
        } finally {
            setBusy(false)
        }
    }

    const btnSize = size ? `btn-${size}` : ''

    return (
        <div className="dlo-wrap" ref={ref}>
            <button
                className={`btn btn-success ${btnSize}`}
                type="button"
                disabled={busy}
                onClick={() => setOpen(!open)}
            >
                <i className={`bi ${busy ? 'bi-hourglass-split' : 'bi-download'} me-2`}></i>
                {busy ? 'Preparing...' : 'Download'}
                <i className={`bi bi-chevron-${open ? 'up' : 'down'} ms-2`}></i>
            </button>

            {open && (
                <div className="dlo-panel shadow">
                    {OPTIONS.map((section, sIdx) => (
                        <div key={sIdx} className="dlo-section">
                            <div className="dlo-section-title">{section.group}</div>
                            {section.items.map((item, iIdx) => (
                                <button
                                    type="button"
                                    className="dlo-item"
                                    key={iIdx}
                                    onClick={() => handleSelect(item.mode)}
                                >
                                    <i className={`bi ${item.icon} dlo-item-icon`}></i>
                                    <span className="dlo-item-text">
                                        <span className="dlo-item-title">{item.title}</span>
                                        <span className="dlo-item-desc">{item.desc}</span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    ))}
                </div>
            )}

            <style>{`
                .dlo-wrap {
                    position: relative;
                    display: inline-block;
                }

                .dlo-panel {
                    position: absolute;
                    top: calc(100% + 6px);
                    left: 0;
                    z-index: 2000;
                    background: #ffffff;
                    border: 1px solid #dee2e6;
                    border-radius: 10px;
                    min-width: 320px;
                    max-width: 360px;
                    padding: 8px 0;
                }

                .dlo-section {
                    padding: 4px 0;
                }

                .dlo-section:not(:last-child) {
                    border-bottom: 1px solid #eee;
                }

                .dlo-section-title {
                    font-size: 0.72rem;
                    font-weight: 700;
                    letter-spacing: 0.04em;
                    color: #868e96;
                    text-transform: uppercase;
                    padding: 6px 14px 4px 14px;
                }

                .dlo-item {
                    width: 100%;
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    text-align: left;
                    background: none;
                    border: none;
                    padding: 8px 14px;
                    cursor: pointer;
                }

                .dlo-item:hover {
                    background: #f1f5fb;
                }

                .dlo-item-icon {
                    font-size: 1.1rem;
                    margin-top: 2px;
                    flex: 0 0 auto;
                }

                .dlo-item-text {
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                }

                .dlo-item-title {
                    font-weight: 600;
                    font-size: 0.9rem;
                    color: #212529;
                }

                .dlo-item-desc {
                    font-size: 0.78rem;
                    color: #868e96;
                }
            `}</style>
        </div>
    )
}

export default DownloadOptions
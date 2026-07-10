import { useState, useRef, useEffect } from 'react'

function ColumnVisibilityToggle({ columns, hiddenColumns, onToggle, onShowAll, onHideAll }) {
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState('')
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

    useEffect(() => {
        if (!open) setSearch('')
    }, [open])

    const visibleCount = columns.length - hiddenColumns.size
    const filtered = columns
        .map((col, idx) => ({ col, idx }))
        .filter(({ col, idx }) => {
            const label = col || `(Column ${idx + 1})`
            return label.toLowerCase().includes(search.toLowerCase())
        })

    return (
        <div className="cvt-wrap" ref={ref}>
            <button
                className="btn btn-outline-dark"
                type="button"
                onClick={() => setOpen(!open)}
            >
                <i className="bi bi-layout-three-columns me-2"></i>
                Columns ({visibleCount}/{columns.length})
                <i className={`bi bi-chevron-${open ? 'up' : 'down'} ms-2`}></i>
            </button>

            {open && (
                <div className="cvt-panel shadow">
                    <div className="cvt-title-bar">
                        <span>
                            <i className="bi bi-eye me-2"></i>
                            Hide / Show Columns
                            <span className="cvt-badge">{visibleCount}/{columns.length} visible</span>
                        </span>
                    </div>

                    <div className="cvt-toolbar">
                        <div className="cvt-search">
                            <i className="bi bi-search"></i>
                            <input
                                type="text"
                                placeholder="Search columns..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="cvt-toolbar-actions">
                            <button type="button" className="cvt-action-btn cvt-action-show" onClick={onShowAll}>
                                <i className="bi bi-check2-all me-1"></i> Show all
                            </button>
                            <button type="button" className="cvt-action-btn cvt-action-hide" onClick={onHideAll}>
                                <i className="bi bi-x-lg me-1"></i> Hide all
                            </button>
                        </div>
                    </div>

                    <div className="cvt-panel-list">
                        {filtered.length === 0 && (
                            <div className="cvt-empty">No columns match "{search}"</div>
                        )}
                        {filtered.map(({ col, idx }) => {
                            const checked = !hiddenColumns.has(col)
                            return (
                                <label
                                    className={`cvt-item ${checked ? 'cvt-item-checked' : ''}`}
                                    key={idx}
                                    title={col}
                                    onClick={() => onToggle(col)}
                                >
                                    <span className={`cvt-checkbox ${checked ? 'cvt-checked' : ''}`}>
                                        {checked && (
                                            <svg viewBox="0 0 16 16" width="12" height="12">
                                                <polyline
                                                    points="2,8.5 6,12.5 14,3.5"
                                                    fill="none"
                                                    stroke="white"
                                                    strokeWidth="2.6"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        )}
                                    </span>
                                    <span className="cvt-item-text">
                                        {col || `(Column ${idx + 1})`}
                                    </span>
                                </label>
                            )
                        })}
                    </div>
                </div>
            )}

            <style>{`
                .cvt-wrap {
                    position: relative;
                    display: inline-block;
                }

                .cvt-panel {
                    position: absolute;
                    top: calc(100% + 6px);
                    left: 0;
                    z-index: 2000;
                    background: #ffffff;
                    border: 1px solid #dee2e6;
                    border-radius: 12px;
                    min-width: 460px;
                    max-width: 520px;
                    overflow: hidden;
                }

                .cvt-title-bar {
                    background: linear-gradient(135deg, #198754, #146c43);
                    color: #ffffff;
                    padding: 12px 16px;
                    font-weight: 700;
                    font-size: 0.95rem;
                    display: flex;
                    align-items: center;
                }

                .cvt-badge {
                    background: rgba(255,255,255,0.22);
                    border-radius: 20px;
                    padding: 2px 10px;
                    font-size: 0.7rem;
                    font-weight: 600;
                    margin-left: 10px;
                }

                .cvt-toolbar {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                    padding: 12px 14px 8px 14px;
                    flex-wrap: wrap;
                }

                .cvt-search {
                    flex: 1 1 auto;
                    min-width: 160px;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    background: #f1f3f5;
                    border: 1px solid #dee2e6;
                    border-radius: 8px;
                    padding: 6px 10px;
                    color: #6c757d;
                }

                .cvt-search input {
                    border: none;
                    background: transparent;
                    outline: none;
                    font-size: 0.86rem;
                    width: 100%;
                    color: #212529;
                }

                .cvt-toolbar-actions {
                    display: flex;
                    gap: 6px;
                    flex: 0 0 auto;
                }

                .cvt-action-btn {
                    border-radius: 6px;
                    padding: 6px 10px;
                    font-size: 0.78rem;
                    font-weight: 700;
                    border: 1px solid transparent;
                    white-space: nowrap;
                }

                .cvt-action-show {
                    background: #e7f7ee;
                    color: #146c43;
                    border-color: #b7e4c7;
                }

                .cvt-action-show:hover {
                    background: #d4f1e0;
                }

                .cvt-action-hide {
                    background: #fdeeee;
                    color: #b02a37;
                    border-color: #f5c2c7;
                }

                .cvt-action-hide:hover {
                    background: #fadadd;
                }

                .cvt-panel-list {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 4px 8px;
                    max-height: 340px;
                    overflow-y: auto;
                    padding: 6px 14px 14px 14px;
                }

                .cvt-empty {
                    grid-column: 1 / -1;
                    text-align: center;
                    color: #adb5bd;
                    font-size: 0.85rem;
                    padding: 20px 0;
                }

                .cvt-item {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 9px 10px;
                    border-radius: 8px;
                    cursor: pointer;
                    margin: 0;
                    user-select: none;
                    border: 1.5px solid transparent;
                    background: #f8f9fb;
                }

                .cvt-item:hover {
                    background: #eef6f1;
                    border-color: #b7e4c7;
                }

                .cvt-item-checked {
                    background: #eaf7ef;
                    border-color: #198754;
                }

                .cvt-checkbox {
                    flex: 0 0 20px;
                    width: 20px;
                    height: 20px;
                    border: 2.2px solid #adb5bd;
                    border-radius: 5px;
                    background: #ffffff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.15s ease, border-color 0.15s ease;
                }

                .cvt-checkbox.cvt-checked {
                    background: #198754;
                    border-color: #198754;
                }

                .cvt-item-text {
                    flex: 1 1 auto;
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: #212529;
                }

                @media (max-width: 520px) {
                    .cvt-panel {
                        min-width: 300px;
                    }
                    .cvt-panel-list {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    )
}

export default ColumnVisibilityToggle
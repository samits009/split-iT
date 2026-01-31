import { useState, useRef } from 'react';
import {
  Camera,
  Upload,
  X,
  Loader,
  Check,
  Edit3,
  Sparkles,
  Image as ImageIcon,
  Cloud,
  AlertCircle,
  Users,
  Plus,
  ChevronDown,
  Minus,
  User,
  Split,
  Trash2,
  ScanLine,
  PenLine,
  Calendar,
  DollarSign,
  Store,
  Tag
} from 'lucide-react';
import { extractTextFromImage } from '../services/ocrService';
import { categorizeExpense } from '../services/aiService';
import { uploadToIPFS, isPinataConfigured, getIPFSUrl } from '../services/ipfsService';
import { CURRENCY_SYMBOL, formatINR } from '../utils/currency';

const ReceiptScanner = ({ isOpen, onClose, onExpenseAdded, groups = [], onAddGroup }) => {
  // Mode: 'scanner' or 'manual'
  const [mode, setMode] = useState('scanner');
  const [step, setStep] = useState('upload'); // upload, processing, review, confirm
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [ipfsCid, setIpfsCid] = useState(null);
  const [ipfsError, setIpfsError] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState('Personal');
  const [showGroupDropdown, setShowGroupDropdown] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [splitWith, setSplitWith] = useState(0);

  // Itemized split state
  const [useItemizedSplit, setUseItemizedSplit] = useState(false);
  const [items, setItems] = useState([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemAmount, setNewItemAmount] = useState('');
  const [newItemType, setNewItemType] = useState('shared'); // 'shared' or 'personal'
  const [newItemPaidBy, setNewItemPaidBy] = useState('You');

  // Manual entry form state
  const [manualForm, setManualForm] = useState({
    merchant: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Food',
    notes: ''
  });

  const fileInputRef = useRef(null);

  const handleImageSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setStep('processing');
    setIsProcessing(true);
    setProcessingStep(0);
    setIpfsError(null);

    try {
      setProcessingStep(1);
      const extractedText = await extractTextFromImage(file);
      console.log('OCR extracted text:', extractedText);

      setProcessingStep(2);
      const categorized = await categorizeExpense(extractedText);
      console.log('AI categorized data:', categorized);

      setProcessingStep(3);
      let cid = null;
      try {
        cid = await uploadToIPFS(file, {
          name: `receipt_${Date.now()}.${file.name.split('.').pop()}`,
          merchant: categorized.merchant || 'Unknown',
          amount: categorized.amount || '0',
          date: categorized.date || new Date().toISOString().split('T')[0]
        });
        console.log('IPFS upload successful, CID:', cid);
        setIpfsCid(cid);
      } catch (ipfsErr) {
        console.error('IPFS upload failed:', ipfsErr);
        setIpfsError('IPFS upload failed - receipt will be saved locally');
      }

      setExtractedData(categorized);
      setStep('review');
    } catch (error) {
      console.error('Error processing receipt:', error);
      setExtractedData({
        merchant: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        category: 'Other',
        confidence: 0
      });
      setStep('review');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFieldChange = (field, value) => {
    setExtractedData(prev => ({ ...prev, [field]: value }));
  };

  // Itemized split functions
  const addItem = () => {
    if (!newItemName.trim() || !newItemAmount) return;

    const item = {
      id: Date.now(),
      name: newItemName.trim(),
      amount: parseFloat(newItemAmount) || 0,
      type: newItemType, // 'shared' or 'personal'
      paidBy: newItemType === 'personal' ? newItemPaidBy : null
    };

    setItems(prev => [...prev, item]);
    setNewItemName('');
    setNewItemAmount('');
    setNewItemType('shared');
  };

  const removeItem = (itemId) => {
    setItems(prev => prev.filter(i => i.id !== itemId));
  };

  const toggleItemType = (itemId) => {
    setItems(prev => prev.map(item =>
      item.id === itemId
        ? { ...item, type: item.type === 'shared' ? 'personal' : 'shared' }
        : item
    ));
  };

  // Calculate split amounts
  const currentGroup = groups.find(g => g.name === selectedGroup);
  const memberCount = currentGroup?.members?.length || 1;

  const sharedTotal = items.filter(i => i.type === 'shared').reduce((sum, i) => sum + i.amount, 0);
  const personalTotal = items.filter(i => i.type === 'personal').reduce((sum, i) => sum + i.amount, 0);
  const itemsTotal = sharedTotal + personalTotal;
  const perPersonShare = memberCount > 0 ? sharedTotal / memberCount : 0;

  // Get personal items by person
  const getPersonalAmount = (person) => {
    return items.filter(i => i.type === 'personal' && i.paidBy === person)
      .reduce((sum, i) => sum + i.amount, 0);
  };

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) return;

    // Generate a random color from a preset palette
    const colors = [
      'rgba(59, 130, 246, 0.2)',   // Blue
      'rgba(139, 92, 246, 0.2)',   // Purple
      'rgba(249, 115, 22, 0.2)',   // Orange
      'rgba(16, 185, 129, 0.2)',   // Green
      'rgba(236, 72, 153, 0.2)',   // Pink
      'rgba(6, 182, 212, 0.2)'     // Cyan
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newGroup = {
      id: Date.now(),
      name: newGroupName.trim(),
      emoji: '👥',
      color: randomColor,
      members: [
        { id: Date.now(), name: 'You', avatar: null }
      ],
      expenses: [],
      totalExpenses: 0,
      totalAmount: 0,
      yourBalance: 0
    };

    if (onAddGroup) {
      onAddGroup(newGroup);
    }

    setSelectedGroup(newGroupName.trim());
    setNewGroupName('');
    setShowCreateGroup(false);
    setShowGroupDropdown(false);
  };

  const handleConfirm = () => {
    const totalAmount = useItemizedSplit ? itemsTotal : (parseFloat(extractedData.amount) || 0);

    const expense = {
      id: Date.now(),
      ...extractedData,
      amount: totalAmount,
      ipfsCid: ipfsCid || null,
      ipfsUrl: ipfsCid ? getIPFSUrl(ipfsCid) : null,
      settled: false,
      type: 'debit',
      group: selectedGroup,
      splitWith: selectedGroup !== 'Personal' ? memberCount : 0,
      createdAt: new Date().toISOString(),
      // Itemized split data
      useItemizedSplit,
      items: useItemizedSplit ? items : [],
      sharedTotal: useItemizedSplit ? sharedTotal : totalAmount,
      personalTotal: useItemizedSplit ? personalTotal : 0,
      perPersonShare: useItemizedSplit ? perPersonShare : (selectedGroup !== 'Personal' ? totalAmount / memberCount : totalAmount)
    };

    console.log('Saving expense with itemized split:', expense);
    onExpenseAdded(expense);
    handleClose();
  };

  // Handle manual expense submission
  const handleManualSubmit = () => {
    // When using itemized split, don't require amount field
    if (!manualForm.merchant.trim()) {
      return;
    }

    // Check if we have amount (for normal) or items (for itemized)
    if (!useItemizedSplit && !manualForm.amount) {
      return;
    }

    if (useItemizedSplit && items.length === 0) {
      return;
    }

    const totalAmount = useItemizedSplit ? itemsTotal : (parseFloat(manualForm.amount) || 0);

    const expense = {
      id: Date.now(),
      merchant: manualForm.merchant.trim(),
      amount: totalAmount,
      date: manualForm.date,
      category: manualForm.category,
      notes: manualForm.notes,
      ipfsCid: null,
      ipfsUrl: null,
      settled: false,
      type: 'debit',
      group: selectedGroup,
      splitWith: selectedGroup !== 'Personal' ? memberCount : 0,
      createdAt: new Date().toISOString(),
      isManualEntry: true,
      // Itemized split data
      useItemizedSplit,
      items: useItemizedSplit ? items : [],
      sharedTotal: useItemizedSplit ? sharedTotal : totalAmount,
      personalTotal: useItemizedSplit ? personalTotal : 0,
      perPersonShare: useItemizedSplit ? perPersonShare : (selectedGroup !== 'Personal' ? totalAmount / memberCount : totalAmount)
    };

    console.log('Saving manual expense:', expense);
    onExpenseAdded(expense);
    handleClose();
  };

  const handleClose = () => {
    setMode('scanner');
    setStep('upload');
    setSelectedImage(null);
    setImagePreview(null);
    setExtractedData(null);
    setIsProcessing(false);
    setProcessingStep(0);
    setIpfsCid(null);
    setIpfsError(null);
    setSelectedGroup('Personal');
    setShowGroupDropdown(false);
    setShowCreateGroup(false);
    setNewGroupName('');
    setSplitWith(0);
    setUseItemizedSplit(false);
    setItems([]);
    setNewItemName('');
    setNewItemAmount('');
    setManualForm({
      merchant: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      category: 'Food',
      notes: ''
    });
    onClose();
  };

  const categories = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Utilities', 'Other'];

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content scanner-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="scanner-header">
          <div className="flex items-center gap-3">
            <div className="scanner-icon">
              <Plus size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600 }}>
                Add Expense
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                {mode === 'scanner' ? 'AI-powered receipt scanning' : 'Enter expense details manually'}
              </p>
            </div>
          </div>
          <button className="btn btn-icon btn-secondary" onClick={handleClose}>
            <X size={18} />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="expense-mode-tabs">
          <button
            className={`mode-tab ${mode === 'scanner' ? 'active' : ''}`}
            onClick={() => setMode('scanner')}
          >
            <ScanLine size={18} />
            <span>Smart Scanner</span>
          </button>
          <button
            className={`mode-tab ${mode === 'manual' ? 'active' : ''}`}
            onClick={() => setMode('manual')}
          >
            <PenLine size={18} />
            <span>Manual Entry</span>
          </button>
        </div>

        {/* Content based on mode and step */}
        <div className="scanner-content">
          {/* Manual Entry Mode */}
          {mode === 'manual' && (
            <div className="manual-entry-form">
              <div className="form-group">
                <label>
                  <Store size={14} />
                  Merchant / Description
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., Big Bazaar, Coffee Shop, Uber"
                  value={manualForm.merchant}
                  onChange={(e) => setManualForm(prev => ({ ...prev, merchant: e.target.value }))}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    <DollarSign size={14} />
                    Amount ({CURRENCY_SYMBOL})
                  </label>
                  <input
                    type="number"
                    className="input"
                    placeholder="0.00"
                    value={manualForm.amount}
                    onChange={(e) => setManualForm(prev => ({ ...prev, amount: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>
                    <Calendar size={14} />
                    Date
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={manualForm.date}
                    onChange={(e) => setManualForm(prev => ({ ...prev, date: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>
                  <Tag size={14} />
                  Category
                </label>
                <div className="category-grid">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      className={`category-chip ${manualForm.category === cat ? 'selected' : ''}`}
                      onClick={() => setManualForm(prev => ({ ...prev, category: cat }))}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>
                  <Users size={14} />
                  Assign to Group
                </label>
                <div className="group-selector" style={{ position: 'relative' }}>
                  <button
                    className="group-select-btn"
                    onClick={() => setShowGroupDropdown(!showGroupDropdown)}
                  >
                    <span>{selectedGroup}</span>
                    <ChevronDown size={16} />
                  </button>
                  {showGroupDropdown && (
                    <div className="group-dropdown">
                      <button
                        className={`group-option ${selectedGroup === 'Personal' ? 'selected' : ''}`}
                        onClick={() => { setSelectedGroup('Personal'); setShowGroupDropdown(false); }}
                      >
                        <User size={14} />
                        <span>Personal</span>
                      </button>
                      {groups.map(group => (
                        <button
                          key={group.id}
                          className={`group-option ${selectedGroup === group.name ? 'selected' : ''}`}
                          onClick={() => { setSelectedGroup(group.name); setShowGroupDropdown(false); }}
                        >
                          <span>{group.emoji}</span>
                          <span>{group.name}</span>
                          <span className="member-count">{group.members?.length || 0}</span>
                        </button>
                      ))}
                      <button
                        className="group-option create-new"
                        onClick={() => { setShowCreateGroup(true); setShowGroupDropdown(false); }}
                      >
                        <Plus size={14} />
                        <span>Create New Group</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {showCreateGroup && (
                <div className="create-group-inline">
                  <input
                    type="text"
                    className="input"
                    placeholder="New group name..."
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                  />
                  <button className="btn btn-primary" onClick={handleCreateGroup}>
                    Create
                  </button>
                  <button className="btn btn-secondary" onClick={() => setShowCreateGroup(false)}>
                    Cancel
                  </button>
                </div>
              )}

              {/* Custom Split Section - Only show when group is selected */}
              {selectedGroup !== 'Personal' && (
                <div className="form-group itemized-section">
                  <div className="itemized-header">
                    <label>
                      <Split size={14} />
                      Custom Split
                    </label>
                    <button
                      className={`toggle-btn ${useItemizedSplit ? 'active' : ''}`}
                      onClick={() => setUseItemizedSplit(!useItemizedSplit)}
                    >
                      {useItemizedSplit ? 'Enabled' : 'Enable'}
                    </button>
                  </div>

                  {!useItemizedSplit && currentGroup && (
                    <div className="split-info">
                      <span>Equal split between {memberCount} members</span>
                      <span className="split-amount">
                        {formatINR((parseFloat(manualForm.amount) || 0) / memberCount)} each
                      </span>
                    </div>
                  )}

                  {useItemizedSplit && (
                    <div className="itemized-content">
                      <p className="itemized-help">
                        Add items and mark them as <strong>shared</strong> (split equally) or <strong>personal</strong> (one person pays).
                      </p>

                      {/* Add Item Form */}
                      <div className="add-item-form">
                        <input
                          type="text"
                          className="input item-name-input"
                          placeholder="Item name (e.g., Pizza)"
                          value={newItemName}
                          onChange={(e) => setNewItemName(e.target.value)}
                        />
                        <div className="amount-input item-amount-input">
                          <span className="currency">{CURRENCY_SYMBOL}</span>
                          <input
                            type="number"
                            className="input"
                            placeholder="0"
                            value={newItemAmount}
                            onChange={(e) => setNewItemAmount(e.target.value)}
                            step="1"
                          />
                        </div>
                        <div className="item-type-toggle">
                          <button
                            className={`type-btn ${newItemType === 'shared' ? 'active' : ''}`}
                            onClick={() => setNewItemType('shared')}
                            title="Split equally"
                          >
                            <Users size={14} />
                          </button>
                          <button
                            className={`type-btn ${newItemType === 'personal' ? 'active' : ''}`}
                            onClick={() => setNewItemType('personal')}
                            title="Personal item"
                          >
                            <User size={14} />
                          </button>
                        </div>
                        {newItemType === 'personal' && (
                          <select
                            className="input paid-by-select"
                            value={newItemPaidBy}
                            onChange={(e) => setNewItemPaidBy(e.target.value)}
                          >
                            <option value="You">You</option>
                            {currentGroup?.members?.filter(m => {
                              const memberName = typeof m === 'string' ? m : m.name;
                              return memberName !== 'You';
                            }).map((member, idx) => {
                              const memberName = typeof member === 'string' ? member : member.name;
                              return (
                                <option key={memberName || idx} value={memberName}>{memberName}</option>
                              );
                            })}
                          </select>
                        )}
                        <button
                          className="btn btn-primary btn-sm add-item-btn"
                          onClick={addItem}
                          disabled={!newItemName.trim() || !newItemAmount}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* Items List */}
                      {items.length > 0 && (
                        <div className="items-list">
                          {items.map(item => (
                            <div key={item.id} className={`item-row ${item.type}`}>
                              <div className="item-info">
                                <span className="item-name">{item.name}</span>
                                <span className="item-type-badge">
                                  {item.type === 'shared' ? (
                                    <><Users size={10} /> Shared</>
                                  ) : (
                                    <><User size={10} /> {item.paidBy}</>
                                  )}
                                </span>
                              </div>
                              <div className="item-amount">{formatINR(item.amount)}</div>
                              <button
                                className="btn btn-icon btn-sm remove-item"
                                onClick={() => removeItem(item.id)}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Split Summary */}
                      {items.length > 0 && (
                        <div className="split-summary">
                          <div className="summary-line">
                            <span>Shared Items:</span>
                            <span>{formatINR(sharedTotal)} ÷ {memberCount} = {formatINR(perPersonShare)}/person</span>
                          </div>
                          {personalTotal > 0 && (
                            <div className="summary-line">
                              <span>Personal Items:</span>
                              <span>{formatINR(personalTotal)}</span>
                            </div>
                          )}
                          <div className="summary-line total">
                            <span>Total:</span>
                            <span>{formatINR(itemsTotal)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="form-group">
                <label>Notes (Optional)</label>
                <textarea
                  className="input"
                  rows={2}
                  placeholder="Add any additional notes..."
                  value={manualForm.notes}
                  onChange={(e) => setManualForm(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>

              {/* Summary */}
              {manualForm.merchant && (manualForm.amount || (useItemizedSplit && items.length > 0)) && (
                <div className="expense-summary">
                  <div className="summary-row">
                    <span>Total Amount:</span>
                    <span className="amount">
                      {formatINR(useItemizedSplit ? itemsTotal : (parseFloat(manualForm.amount) || 0))}
                    </span>
                  </div>
                  {selectedGroup !== 'Personal' && !useItemizedSplit && (
                    <div className="summary-row">
                      <span>Split with {memberCount} {memberCount === 1 ? 'person' : 'people'}:</span>
                      <span>{formatINR((parseFloat(manualForm.amount) || 0) / memberCount)} each</span>
                    </div>
                  )}
                  {selectedGroup !== 'Personal' && useItemizedSplit && items.length > 0 && (
                    <>
                      <div className="summary-row">
                        <span>Shared ({formatINR(sharedTotal)}):</span>
                        <span>{formatINR(perPersonShare)} each</span>
                      </div>
                      {personalTotal > 0 && (
                        <div className="summary-row">
                          <span>Personal items:</span>
                          <span>{formatINR(personalTotal)}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Scanner Mode */}
          {mode === 'scanner' && step === 'upload' && (
            <div
              className="upload-zone"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
              />
              <div className="upload-icon">
                <Camera size={32} />
              </div>
              <h3 style={{ marginTop: 'var(--space-4)', marginBottom: 'var(--space-2)' }}>
                Upload Receipt
              </h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                Take a photo or select an image file
              </p>
              <div className="upload-hint">
                <ImageIcon size={14} />
                <span>PNG, JPG up to 10MB</span>
              </div>
              {isPinataConfigured() ? (
                <div className="ipfs-badge connected">
                  <Cloud size={12} />
                  <span>IPFS Connected</span>
                </div>
              ) : (
                <div className="ipfs-badge">
                  <Cloud size={12} />
                  <span>IPFS Demo Mode</span>
                </div>
              )}
            </div>
          )}

          {mode === 'scanner' && step === 'processing' && (
            <div className="processing-state">
              {imagePreview && (
                <div className="image-preview">
                  <img src={imagePreview} alt="Receipt" />
                </div>
              )}
              <div className="processing-indicator">
                <Loader className="animate-spin" size={32} />
                <p style={{ marginTop: 'var(--space-4)' }}>
                  Analyzing receipt with AI...
                </p>
                <div className="processing-steps">
                  <div className={`process-step ${processingStep >= 1 ? 'completed' : ''}`}>
                    {processingStep >= 1 ? <Check size={14} /> : <span className="step-dot" />}
                    Image uploaded
                  </div>
                  <div className={`process-step ${processingStep >= 2 ? 'completed' : processingStep === 1 ? 'active' : ''}`}>
                    {processingStep >= 2 ? <Check size={14} /> : processingStep === 1 ? <Loader size={14} className="animate-spin" /> : <span className="step-dot" />}
                    Running OCR extraction
                  </div>
                  <div className={`process-step ${processingStep >= 3 ? 'completed' : processingStep === 2 ? 'active' : ''}`}>
                    {processingStep >= 3 ? <Check size={14} /> : processingStep === 2 ? <Loader size={14} className="animate-spin" /> : <span className="step-dot" />}
                    AI categorization
                  </div>
                  <div className={`process-step ${ipfsCid ? 'completed' : processingStep === 3 ? 'active' : ''}`}>
                    {ipfsCid ? <Check size={14} /> : processingStep === 3 ? <Loader size={14} className="animate-spin" /> : <span className="step-dot" />}
                    Uploading to IPFS
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === 'scanner' && step === 'review' && extractedData && (
            <div className="review-state">
              <div className="review-grid">
                {imagePreview && (
                  <div className="image-preview small">
                    <img src={imagePreview} alt="Receipt" />
                  </div>
                )}
                <div className="extracted-fields">
                  <div className="confidence-badge">
                    <Sparkles size={14} />
                    AI Confidence: {((extractedData.confidence || 0.85) * 100).toFixed(0)}%
                  </div>

                  {/* IPFS Status */}
                  {ipfsCid && (
                    <div className="ipfs-status success">
                      <Cloud size={14} />
                      <span>Stored on IPFS</span>
                      <a
                        href={getIPFSUrl(ipfsCid)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ipfs-link"
                      >
                        View →
                      </a>
                    </div>
                  )}
                  {ipfsError && (
                    <div className="ipfs-status error">
                      <AlertCircle size={14} />
                      <span>{ipfsError}</span>
                    </div>
                  )}

                  <div className="field-group">
                    <label>Merchant</label>
                    <input
                      type="text"
                      className="input"
                      value={extractedData.merchant}
                      onChange={(e) => handleFieldChange('merchant', e.target.value)}
                      placeholder="Store name"
                    />
                  </div>

                  <div className="field-row">
                    <div className="field-group">
                      <label>Total Amount</label>
                      <div className="amount-input">
                        <span className="currency">{CURRENCY_SYMBOL}</span>
                        <input
                          type="number"
                          className="input"
                          value={useItemizedSplit ? itemsTotal.toFixed(2) : extractedData.amount}
                          onChange={(e) => !useItemizedSplit && handleFieldChange('amount', e.target.value)}
                          placeholder="0.00"
                          step="0.01"
                          disabled={useItemizedSplit}
                        />
                      </div>
                    </div>
                    <div className="field-group">
                      <label>Date</label>
                      <input
                        type="date"
                        className="input"
                        value={extractedData.date}
                        onChange={(e) => handleFieldChange('date', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="field-group">
                    <label>Category</label>
                    <div className="category-pills">
                      {categories.map(cat => (
                        <button
                          key={cat}
                          className={`category-pill ${extractedData.category === cat ? 'active' : ''}`}
                          onClick={() => handleFieldChange('category', cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Group Selection */}
                  <div className="field-group">
                    <label>
                      <Users size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                      Assign to Group
                    </label>
                    <div className="group-select-container">
                      <button
                        className="group-select-btn"
                        onClick={() => setShowGroupDropdown(!showGroupDropdown)}
                      >
                        <span>{selectedGroup}</span>
                        <ChevronDown size={16} style={{
                          transition: 'transform 0.2s',
                          transform: showGroupDropdown ? 'rotate(180deg)' : 'rotate(0)'
                        }} />
                      </button>

                      {showGroupDropdown && (
                        <div className="group-dropdown">
                          <div
                            className={`group-option ${selectedGroup === 'Personal' ? 'active' : ''}`}
                            onClick={() => {
                              setSelectedGroup('Personal');
                              setSplitWith(0);
                              setShowGroupDropdown(false);
                            }}
                          >
                            Personal (No split)
                          </div>

                          {groups.map(group => (
                            <div
                              key={group.id}
                              className={`group-option ${selectedGroup === group.name ? 'active' : ''}`}
                              onClick={() => {
                                setSelectedGroup(group.name);
                                setSplitWith(group.members?.length || 0);
                                setShowGroupDropdown(false);
                              }}
                            >
                              <span>{group.emoji} {group.name}</span>
                              <span className="member-count">{group.members?.length || 0} members</span>
                            </div>
                          ))}

                          <div className="group-option create-new" onClick={() => setShowCreateGroup(true)}>
                            <Plus size={14} />
                            <span>Create New Group</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Create Group Inline Form */}
                    {showCreateGroup && (
                      <div className="create-group-form">
                        <input
                          type="text"
                          className="input"
                          placeholder="Enter group name..."
                          value={newGroupName}
                          onChange={(e) => setNewGroupName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleCreateGroup()}
                          autoFocus
                        />
                        <div className="create-group-actions">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setShowCreateGroup(false);
                              setNewGroupName('');
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={handleCreateGroup}
                            disabled={!newGroupName.trim()}
                          >
                            Create
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Itemized Split Section - Only show when group is selected */}
                  {selectedGroup !== 'Personal' && (
                    <div className="field-group itemized-section">
                      <div className="itemized-header">
                        <label>
                          <Split size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                          Custom Split
                        </label>
                        <button
                          className={`toggle-btn ${useItemizedSplit ? 'active' : ''}`}
                          onClick={() => setUseItemizedSplit(!useItemizedSplit)}
                        >
                          {useItemizedSplit ? 'Enabled' : 'Enable'}
                        </button>
                      </div>

                      {!useItemizedSplit && currentGroup && (
                        <div className="split-info">
                          <span>Equal split between {memberCount} members</span>
                          <span className="split-amount">
                            {formatINR((parseFloat(extractedData.amount) || 0) / memberCount)} each
                          </span>
                        </div>
                      )}

                      {useItemizedSplit && (
                        <div className="itemized-content">
                          <p className="itemized-help">
                            Add items and mark them as <strong>shared</strong> (split equally) or <strong>personal</strong> (one person pays).
                          </p>

                          {/* Add Item Form */}
                          <div className="add-item-form">
                            <input
                              type="text"
                              className="input item-name-input"
                              placeholder="Item name (e.g., Pizza)"
                              value={newItemName}
                              onChange={(e) => setNewItemName(e.target.value)}
                            />
                            <div className="amount-input item-amount-input">
                              <span className="currency">{CURRENCY_SYMBOL}</span>
                              <input
                                type="number"
                                className="input"
                                placeholder="0"
                                value={newItemAmount}
                                onChange={(e) => setNewItemAmount(e.target.value)}
                                step="1"
                              />
                            </div>
                            <div className="item-type-toggle">
                              <button
                                className={`type-btn ${newItemType === 'shared' ? 'active' : ''}`}
                                onClick={() => setNewItemType('shared')}
                                title="Split equally"
                              >
                                <Users size={14} />
                              </button>
                              <button
                                className={`type-btn ${newItemType === 'personal' ? 'active' : ''}`}
                                onClick={() => setNewItemType('personal')}
                                title="Personal item"
                              >
                                <User size={14} />
                              </button>
                            </div>
                            {newItemType === 'personal' && (
                              <select
                                className="input paid-by-select"
                                value={newItemPaidBy}
                                onChange={(e) => setNewItemPaidBy(e.target.value)}
                              >
                                <option value="You">You</option>
                                {currentGroup?.members?.filter(m => {
                                  const memberName = typeof m === 'string' ? m : m.name;
                                  return memberName !== 'You';
                                }).map((member, idx) => {
                                  const memberName = typeof member === 'string' ? member : member.name;
                                  return (
                                    <option key={memberName || idx} value={memberName}>{memberName}</option>
                                  );
                                })}
                              </select>
                            )}
                            <button
                              className="btn btn-primary btn-sm add-item-btn"
                              onClick={addItem}
                              disabled={!newItemName.trim() || !newItemAmount}
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          {/* Items List */}
                          {items.length > 0 && (
                            <div className="items-list">
                              {items.map(item => (
                                <div key={item.id} className={`item-row ${item.type}`}>
                                  <div className="item-info">
                                    <span className="item-name">{item.name}</span>
                                    <span className={`item-type-badge ${item.type}`}>
                                      {item.type === 'shared' ? (
                                        <><Users size={10} /> Shared</>
                                      ) : (
                                        <><User size={10} /> {item.paidBy}</>
                                      )}
                                    </span>
                                  </div>
                                  <div className="item-actions">
                                    <span className="item-amount">{formatINR(item.amount)}</span>
                                    <button
                                      className="btn btn-icon btn-sm"
                                      onClick={() => toggleItemType(item.id)}
                                      title="Toggle shared/personal"
                                    >
                                      {item.type === 'shared' ? <User size={12} /> : <Users size={12} />}
                                    </button>
                                    <button
                                      className="btn btn-icon btn-sm btn-danger"
                                      onClick={() => removeItem(item.id)}
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Split Summary */}
                          {items.length > 0 && (
                            <div className="split-summary">
                              <div className="summary-row">
                                <span>Shared Items Total</span>
                                <span>{formatINR(sharedTotal)}</span>
                              </div>
                              <div className="summary-row">
                                <span>Personal Items Total</span>
                                <span>{formatINR(personalTotal)}</span>
                              </div>
                              <div className="summary-divider" />
                              <div className="summary-row total">
                                <span>Bill Total</span>
                                <span>{formatINR(itemsTotal)}</span>
                              </div>
                              <div className="summary-divider" />
                              <div className="summary-row highlight">
                                <span>Each person pays (shared)</span>
                                <strong>{formatINR(perPersonShare)}</strong>
                              </div>
                              {personalTotal > 0 && (
                                <p className="personal-note">
                                  + Personal items are paid by the person who ordered them
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="field-group">
                    <label>Notes (Optional)</label>
                    <textarea
                      className="input"
                      rows={2}
                      placeholder="Add any notes..."
                      value={extractedData.notes || ''}
                      onChange={(e) => handleFieldChange('notes', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Manual Entry Footer - Always visible at bottom */}
        {mode === 'manual' && (
          <div className="manual-entry-footer">
            <button
              className="btn btn-primary submit-expense-btn"
              onClick={handleManualSubmit}
              disabled={!manualForm.merchant.trim() || (!useItemizedSplit && !manualForm.amount) || (useItemizedSplit && items.length === 0)}
            >
              <Check size={18} />
              Add Expense
            </button>
          </div>
        )}

        {/* Footer Actions */}
        {mode === 'scanner' && step === 'review' && (
          <div className="scanner-footer">
            <button className="btn btn-secondary" onClick={() => setStep('upload')}>
              Scan Another
            </button>
            <button className="btn btn-primary" onClick={handleConfirm}>
              <Check size={18} />
              Confirm & Save
            </button>
          </div>
        )}

        <style>{`
          .scanner-modal {
            max-width: 650px;
            padding: 0;
            overflow: hidden;
          }
          
          .scanner-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: var(--space-6);
            border-bottom: 1px solid var(--glass-border);
          }
          
          .scanner-icon {
            width: 44px;
            height: 44px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--color-accent-gradient);
            border-radius: var(--radius-lg);
            color: white;
          }
          
          .scanner-content {
            padding: var(--space-6);
            max-height: 55vh;
            overflow-y: auto;
          }

          /* Manual Entry Footer - Fixed at bottom */
          .manual-entry-footer {
            padding: var(--space-4) var(--space-6);
            border-top: 1px solid var(--glass-border);
            background: rgba(3, 7, 18, 0.95);
            position: sticky;
            bottom: 0;
          }

          .manual-entry-footer .submit-expense-btn {
            width: 100%;
            justify-content: center;
          }

          /* Mode Tabs */
          .expense-mode-tabs {
            display: flex;
            gap: var(--space-2);
            padding: 0 var(--space-6);
            padding-bottom: var(--space-4);
            border-bottom: 1px solid var(--glass-border);
          }

          .mode-tab {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            padding: var(--space-3) var(--space-5);
            font-size: var(--text-sm);
            font-weight: 500;
            color: var(--color-text-muted);
            background: transparent;
            border: 1px solid transparent;
            border-radius: var(--radius-lg);
            cursor: pointer;
            transition: all var(--transition-fast);
            flex: 1;
            justify-content: center;
          }

          .mode-tab:hover {
            color: var(--color-text-primary);
            background: rgba(255, 255, 255, 0.03);
          }

          .mode-tab.active {
            color: var(--color-accent-primary);
            background: rgba(59, 130, 246, 0.1);
            border-color: rgba(59, 130, 246, 0.3);
          }

          /* Manual Entry Form */
          .manual-entry-form {
            display: flex;
            flex-direction: column;
            gap: var(--space-5);
          }

          .manual-entry-form .form-group {
            display: flex;
            flex-direction: column;
            gap: var(--space-2);
          }

          .manual-entry-form .form-group label {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            font-size: var(--text-sm);
            font-weight: 500;
            color: var(--color-text-secondary);
          }

          .manual-entry-form .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: var(--space-4);
          }

          .category-grid {
            display: flex;
            flex-wrap: wrap;
            gap: var(--space-2);
          }

          .category-chip {
            padding: var(--space-2) var(--space-4);
            font-size: var(--text-sm);
            color: var(--color-text-secondary);
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-full);
            cursor: pointer;
            transition: all var(--transition-fast);
          }

          .category-chip:hover {
            background: rgba(255, 255, 255, 0.08);
            color: var(--color-text-primary);
          }

          .category-chip.selected {
            background: rgba(59, 130, 246, 0.15);
            border-color: var(--color-accent-primary);
            color: var(--color-accent-primary);
          }

          .expense-summary {
            padding: var(--space-4);
            background: rgba(59, 130, 246, 0.08);
            border: 1px solid rgba(59, 130, 246, 0.2);
            border-radius: var(--radius-lg);
          }

          .summary-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: var(--space-2) 0;
          }

          .summary-row:not(:last-child) {
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          }

          .summary-row .amount {
            font-size: var(--text-lg);
            font-weight: 600;
            color: var(--color-accent-primary);
          }

          .submit-expense-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: var(--space-2);
            width: 100%;
            padding: var(--space-4);
            font-size: var(--text-base);
            margin-top: var(--space-2);
          }

          .submit-expense-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          .create-group-inline {
            display: flex;
            gap: var(--space-2);
            align-items: center;
            padding: var(--space-3);
            background: rgba(255, 255, 255, 0.03);
            border-radius: var(--radius-lg);
          }

          .create-group-inline .input {
            flex: 1;
          }
          
          .scanner-footer {
            display: flex;
            justify-content: flex-end;
            gap: var(--space-3);
            padding: var(--space-6);
            border-top: 1px solid var(--glass-border);
            background: rgba(0, 0, 0, 0.2);
          }
          
          .upload-icon {
            width: 64px;
            height: 64px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(59, 130, 246, 0.1);
            border-radius: var(--radius-xl);
            color: var(--color-accent-primary);
            margin: 0 auto;
          }
          
          .upload-hint {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            margin-top: var(--space-4);
            font-size: var(--text-xs);
            color: var(--color-text-muted);
          }

          .ipfs-badge {
            display: inline-flex;
            align-items: center;
            gap: var(--space-1);
            margin-top: var(--space-3);
            padding: var(--space-1) var(--space-2);
            background: rgba(255, 255, 255, 0.05);
            border-radius: var(--radius-full);
            font-size: var(--text-xs);
            color: var(--color-text-muted);
          }

          .ipfs-badge.connected {
            background: rgba(16, 185, 129, 0.15);
            color: var(--color-success);
          }

          .ipfs-status {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            padding: var(--space-2) var(--space-3);
            border-radius: var(--radius-md);
            font-size: var(--text-sm);
          }

          .ipfs-status.success {
            background: rgba(16, 185, 129, 0.1);
            color: var(--color-success);
          }

          .ipfs-status.error {
            background: rgba(239, 68, 68, 0.1);
            color: var(--color-error);
          }

          .ipfs-link {
            margin-left: auto;
            color: inherit;
            opacity: 0.8;
          }

          .ipfs-link:hover {
            opacity: 1;
          }
          
          .processing-state {
            text-align: center;
            padding: var(--space-8) 0;
          }
          
          .image-preview {
            width: 100%;
            max-height: 200px;
            border-radius: var(--radius-lg);
            overflow: hidden;
            margin-bottom: var(--space-6);
          }
          
          .image-preview.small {
            max-height: 150px;
          }
          
          .image-preview img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
          
          .processing-indicator {
            color: var(--color-text-secondary);
          }
          
          .animate-spin {
            animation: spin 1s linear infinite;
          }
          
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          
          .processing-steps {
            display: flex;
            flex-direction: column;
            gap: var(--space-2);
            margin-top: var(--space-6);
            text-align: left;
            max-width: 200px;
            margin-left: auto;
            margin-right: auto;
          }
          
          .process-step {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            font-size: var(--text-sm);
            color: var(--color-text-muted);
          }
          
          .process-step.completed {
            color: var(--color-success);
          }
          
          .process-step.active {
            color: var(--color-accent-primary);
          }
          
          .step-dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: var(--color-text-muted);
            margin: 0 4px;
          }
          
          .review-grid {
            display: grid;
            gap: var(--space-6);
          }
          
          .extracted-fields {
            display: flex;
            flex-direction: column;
            gap: var(--space-4);
          }
          
          .confidence-badge {
            display: inline-flex;
            align-items: center;
            gap: var(--space-2);
            padding: var(--space-2) var(--space-3);
            background: rgba(139, 92, 246, 0.15);
            color: var(--color-accent-secondary);
            border-radius: var(--radius-full);
            font-size: var(--text-sm);
            font-weight: 500;
            width: fit-content;
          }
          
          .field-group {
            display: flex;
            flex-direction: column;
            gap: var(--space-2);
          }
          
          .field-group label {
            font-size: var(--text-sm);
            font-weight: 500;
            color: var(--color-text-secondary);
          }
          
          .field-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: var(--space-4);
          }
          
          .amount-input {
            position: relative;
          }
          
          .amount-input .currency {
            position: absolute;
            left: var(--space-4);
            top: 50%;
            transform: translateY(-50%);
            color: var(--color-text-muted);
          }
          
          .amount-input .input {
            padding-left: 32px;
          }
          
          .category-pills {
            display: flex;
            flex-wrap: wrap;
            gap: var(--space-2);
          }
          
          .category-pill {
            padding: var(--space-2) var(--space-3);
            font-size: var(--text-sm);
            color: var(--color-text-secondary);
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-full);
            cursor: pointer;
            transition: all var(--transition-fast);
          }
          
          .category-pill:hover {
            border-color: var(--color-accent-primary);
            color: var(--color-text-primary);
          }
          
          .category-pill.active {
            background: rgba(59, 130, 246, 0.2);
            border-color: var(--color-accent-primary);
            color: var(--color-accent-primary);
          }

          /* Group Selection Styles */
          .group-select-container {
            position: relative;
          }

          .group-select-btn {
            display: flex;
            justify-content: space-between;
            align-items: center;
            width: 100%;
            padding: var(--space-3) var(--space-4);
            background: var(--color-bg-tertiary);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-md);
            color: var(--color-text-primary);
            font-size: var(--text-sm);
            cursor: pointer;
            transition: all var(--transition-fast);
          }

          .group-select-btn:hover {
            border-color: var(--color-accent-primary);
          }

          .group-dropdown {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            margin-top: var(--space-1);
            background: var(--color-bg-secondary);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-md);
            overflow: hidden;
            z-index: 100;
            max-height: 200px;
            overflow-y: auto;
          }

          .group-option {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: var(--space-3) var(--space-4);
            font-size: var(--text-sm);
            color: var(--color-text-secondary);
            cursor: pointer;
            transition: all var(--transition-fast);
          }

          .group-option:hover {
            background: rgba(255, 255, 255, 0.05);
            color: var(--color-text-primary);
          }

          .group-option.active {
            background: rgba(59, 130, 246, 0.1);
            color: var(--color-accent-primary);
          }

          .group-option.create-new {
            display: flex;
            gap: var(--space-2);
            border-top: 1px solid var(--glass-border);
            color: var(--color-accent-primary);
          }

          .member-count {
            font-size: var(--text-xs);
            color: var(--color-text-muted);
          }

          .create-group-form {
            margin-top: var(--space-3);
            padding: var(--space-3);
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-md);
          }

          .create-group-actions {
            display: flex;
            justify-content: flex-end;
            gap: var(--space-2);
            margin-top: var(--space-3);
          }

          .btn-sm {
            padding: var(--space-2) var(--space-3) !important;
            font-size: var(--text-sm) !important;
          }

          .split-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: var(--space-2);
            padding: var(--space-2) var(--space-3);
            background: rgba(59, 130, 246, 0.1);
            border-radius: var(--radius-md);
            font-size: var(--text-sm);
            color: var(--color-accent-primary);
          }

          .split-amount {
            font-weight: 600;
          }

          /* Itemized Split Styles */
          .itemized-section {
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-lg);
            padding: var(--space-4);
          }

          .itemized-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .toggle-btn {
            padding: var(--space-1) var(--space-3);
            font-size: var(--text-xs);
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-full);
            color: var(--color-text-muted);
            cursor: pointer;
            transition: all var(--transition-fast);
          }

          .toggle-btn.active {
            background: rgba(16, 185, 129, 0.15);
            border-color: var(--color-success);
            color: var(--color-success);
          }

          .itemized-content {
            margin-top: var(--space-4);
          }

          .itemized-help {
            font-size: var(--text-xs);
            color: var(--color-text-muted);
            margin-bottom: var(--space-3);
          }

          .add-item-form {
            display: flex;
            gap: var(--space-2);
            align-items: center;
            flex-wrap: wrap;
          }

          .item-name-input {
            flex: 1;
            min-width: 120px;
          }

          .item-amount-input {
            width: 100px;
          }

          .item-type-toggle {
            display: flex;
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-md);
            overflow: hidden;
          }

          .type-btn {
            padding: var(--space-2);
            background: transparent;
            border: none;
            color: var(--color-text-muted);
            cursor: pointer;
            transition: all var(--transition-fast);
          }

          .type-btn.active {
            background: rgba(59, 130, 246, 0.2);
            color: var(--color-accent-primary);
          }

          .type-btn:first-child {
            border-right: 1px solid var(--glass-border);
          }

          .paid-by-select {
            width: 80px;
            padding: var(--space-2) !important;
            font-size: var(--text-xs) !important;
          }

          .add-item-btn {
            padding: var(--space-2) !important;
          }

          .items-list {
            margin-top: var(--space-3);
            display: flex;
            flex-direction: column;
            gap: var(--space-2);
          }

          .item-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: var(--space-2) var(--space-3);
            background: rgba(255, 255, 255, 0.02);
            border-radius: var(--radius-md);
            border-left: 3px solid var(--color-accent-primary);
          }

          .item-row.personal {
            border-left-color: var(--color-warning);
          }

          .item-info {
            display: flex;
            align-items: center;
            gap: var(--space-2);
          }

          .item-name {
            font-size: var(--text-sm);
            font-weight: 500;
          }

          .item-type-badge {
            display: inline-flex;
            align-items: center;
            gap: 2px;
            padding: 2px 6px;
            font-size: 10px;
            border-radius: var(--radius-full);
            background: rgba(59, 130, 246, 0.15);
            color: var(--color-accent-primary);
          }

          .item-type-badge.personal {
            background: rgba(245, 158, 11, 0.15);
            color: var(--color-warning);
          }

          .item-actions {
            display: flex;
            align-items: center;
            gap: var(--space-2);
          }

          .item-amount {
            font-size: var(--text-sm);
            font-weight: 600;
          }

          .btn-danger {
            color: var(--color-error) !important;
          }

          .split-summary {
            margin-top: var(--space-4);
            padding: var(--space-4);
            background: rgba(16, 185, 129, 0.05);
            border: 1px solid rgba(16, 185, 129, 0.2);
            border-radius: var(--radius-md);
          }

          .summary-row {
            display: flex;
            justify-content: space-between;
            font-size: var(--text-sm);
            color: var(--color-text-secondary);
            padding: var(--space-1) 0;
          }

          .summary-row.total {
            font-weight: 600;
            color: var(--color-text-primary);
          }

          .summary-row.highlight {
            color: var(--color-success);
            font-size: var(--text-base);
          }

          .summary-divider {
            height: 1px;
            background: var(--glass-border);
            margin: var(--space-2) 0;
          }

          .personal-note {
            font-size: var(--text-xs);
            color: var(--color-warning);
            margin-top: var(--space-2);
            font-style: italic;
          }
          
          textarea.input {
            resize: none;
          }
        `}</style>
      </div>
    </div>
  );
};

export default ReceiptScanner;

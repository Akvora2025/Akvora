import { useState, useRef, useEffect, useMemo, useId } from 'react';
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronDown, Search, Check, X } from 'lucide-react';

const SearchableSelect = ({
  id,
  name,
  value,
  onChange,
  options = [],
  pinnedOption = null,
  searchable = true,
  clearable = true,
  placeholder = 'Select an option',
  searchPlaceholder = 'Type to search...',
  emptyMessage = 'No matching options found.',
  hasError = false,
  disabled = false,
  buttonRef = null,
  icon: LeadingIcon = null,
  isLoading = false,
  loadingLabel = 'Loading options...'
}) => {
  const prefersReducedMotion = useReducedMotion();
  const generatedId = useId();
  const listboxId = `${id || generatedId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const searchInputRef = useRef(null);
  const listboxRef = useRef(null);
  const optionRefs = useRef([]);

  // Keep external ref synced for validation focus management
  const setTriggerRef = (node) => {
    triggerRef.current = node;
    if (typeof buttonRef === 'function') {
      buttonRef(node);
    } else if (buttonRef && typeof buttonRef === 'object') {
      buttonRef.current = node;
    }
  };

  const filteredOptions = useMemo(() => {
    if (!searchable) return options;
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return options;

    return options.filter((opt) => {
      const haystack = `${opt.label} ${opt.subtitle || ''} ${opt.keywords || ''}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [options, query, searchable]);

  const displayedOptions = useMemo(() => {
    if (!pinnedOption) return filteredOptions;
    const withoutDuplicate = filteredOptions.filter((opt) => opt.value !== pinnedOption.value);
    return [...withoutDuplicate, { ...pinnedOption, isPinned: true }];
  }, [filteredOptions, pinnedOption]);

  const selectedOption = useMemo(() => {
    if (!value) return null;
    if (pinnedOption && pinnedOption.value === value) return pinnedOption;
    return options.find((opt) => opt.value === value) || { value, label: value };
  }, [value, options, pinnedOption]);

  // Close on outside click or focus leaving container
  useEffect(() => {
    if (!isOpen) return;

    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setQuery('');
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [isOpen]);

  // Focus search box (or listbox for non-searchable) when dropdown opens
  useEffect(() => {
    if (!isOpen) return;

    const selectedIdx = displayedOptions.findIndex((opt) => opt.value === value);
    setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);

    const frame = requestAnimationFrame(() => {
      if (searchable) {
        searchInputRef.current?.focus();
      } else {
        listboxRef.current?.focus();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, value, searchable]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset highlight index when search query changes
  useEffect(() => {
    if (!isOpen || !searchable) return;
    setHighlightedIndex(0);
  }, [query, isOpen, searchable]);

  // Keep keyboard-highlighted option visible inside scrollable list
  useEffect(() => {
    if (!isOpen) return;
    const el = optionRefs.current[highlightedIndex];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  const openDropdown = (initialQuery = '') => {
    if (disabled) return;
    setQuery(searchable ? initialQuery : '');
    setIsOpen(true);
  };

  const closeDropdown = (returnFocus = false) => {
    setIsOpen(false);
    setQuery('');
    if (returnFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  };

  const handleSelectOption = (option) => {
    onChange(option.value, option);
    closeDropdown(true);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('', null);
    setQuery('');
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e) => {
    if (disabled) return;

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (isOpen) {
        closeDropdown(false);
      } else {
        openDropdown('');
      }
      return;
    }

    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeDropdown(false);
      return;
    }

    // Printable character opens searchable dropdown directly with typed filter
    if (searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openDropdown(e.key);
    }
  };

  const handleListNavigationKeyDown = (e) => {
    const total = displayedOptions.length;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (total > 0) {
          setHighlightedIndex((prev) => (prev + 1) % total);
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (total > 0) {
          setHighlightedIndex((prev) => (prev - 1 + total) % total);
        }
        break;
      case 'Home':
        e.preventDefault();
        if (total > 0) setHighlightedIndex(0);
        break;
      case 'End':
        e.preventDefault();
        if (total > 0) setHighlightedIndex(total - 1);
        break;
      case 'Enter':
      case ' ':
        if (!searchable || e.key === 'Enter') {
          e.preventDefault();
          if (total > 0 && displayedOptions[highlightedIndex]) {
            handleSelectOption(displayedOptions[highlightedIndex]);
          }
        }
        break;
      case 'Escape':
        e.preventDefault();
        closeDropdown(true);
        break;
      case 'Tab':
        closeDropdown(false);
        break;
      default:
        break;
    }
  };

  const activeDescendantId =
    isOpen && displayedOptions[highlightedIndex]
      ? `${listboxId}-option-${highlightedIndex}`
      : undefined;

  return (
    <div ref={containerRef} className="relative" data-testid={`searchable-select-${name}`}>
      <input type="hidden" name={name} value={value || ''} />

      <button
        ref={setTriggerRef}
        id={id}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={activeDescendantId}
        aria-invalid={hasError}
        onClick={() => (isOpen ? closeDropdown(false) : openDropdown(''))}
        onKeyDown={handleTriggerKeyDown}
        className={`w-full min-h-[44px] px-3.5 py-2.5 text-left text-base sm:text-sm border rounded-lg transition-all duration-200 flex items-center justify-between gap-2 focus:outline-none focus:ring-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
          hasError
            ? 'border-red-500 focus:ring-red-500/40 bg-red-50/30'
            : isOpen
            ? 'border-tech-blue ring-2 ring-tech-blue/25 bg-white'
            : 'border-gray-300 bg-white hover:border-gray-400 focus:ring-tech-blue focus:border-transparent'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0 flex-1">
          {LeadingIcon && (
            <LeadingIcon
              className={`w-4 h-4 flex-shrink-0 ${
                selectedOption ? 'text-tech-blue' : 'text-gray-400'
              }`}
              aria-hidden="true"
            />
          )}
          <span
            className={`truncate ${
              selectedOption ? 'text-gray-900 font-medium' : 'text-gray-400'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>

        <span className="flex items-center gap-1 flex-shrink-0">
          {clearable && selectedOption && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label={`Clear ${name} selection`}
              onClick={handleClear}
              className="p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-tech-blue' : ''
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <Motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: prefersReducedMotion ? 0.05 : 0.16, ease: 'easeOut' }}
            className="absolute z-40 left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden"
          >
            {searchable && (
              <div className="p-2.5 border-b border-gray-100 bg-gray-50/70">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleListNavigationKeyDown}
                    placeholder={searchPlaceholder}
                    aria-label={searchPlaceholder}
                    aria-controls={listboxId}
                    aria-activedescendant={activeDescendantId}
                    className="w-full pl-9 pr-8 py-2 text-base sm:text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-tech-blue focus:border-transparent"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        searchInputRef.current?.focus();
                      }}
                      aria-label="Clear search text"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {isLoading && (
                  <p className="text-[11px] text-tech-blue mt-1.5 px-1">{loadingLabel}</p>
                )}
              </div>
            )}

            <ul
              ref={listboxRef}
              id={listboxId}
              role="listbox"
              tabIndex={searchable ? -1 : 0}
              aria-label={placeholder}
              aria-activedescendant={activeDescendantId}
              onKeyDown={searchable ? undefined : handleListNavigationKeyDown}
              className="max-h-60 overflow-y-auto overscroll-contain divide-y divide-gray-50 py-1 focus:outline-none"
            >
              {isLoading && !searchable && (
                <li className="px-3.5 py-2.5 text-xs text-tech-blue bg-blue-50/40">
                  {loadingLabel}
                </li>
              )}

              {filteredOptions.length === 0 && (
                <li className="px-3.5 py-3 text-xs sm:text-sm text-gray-500 bg-slate-50/70">
                  {emptyMessage}
                </li>
              )}

              {displayedOptions.map((option, index) => {
                const isSelected = value === option.value;
                const isHighlighted = index === highlightedIndex;

                return (
                  <li
                    key={`${option.value}-${option.isPinned ? 'pinned' : 'opt'}`}
                    id={`${listboxId}-option-${index}`}
                    ref={(el) => {
                      optionRefs.current[index] = el;
                    }}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectOption(option);
                    }}
                    className={`min-h-[44px] px-3.5 py-2.5 text-sm cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                      option.isPinned ? 'border-t border-gray-200 bg-slate-50/80' : ''
                    } ${
                      isHighlighted
                        ? 'bg-blue-50 text-tech-blue'
                        : isSelected
                        ? 'bg-blue-50/50 text-gray-900'
                        : 'text-gray-800 hover:bg-gray-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div
                        className={`truncate ${
                          isSelected || option.isPinned ? 'font-semibold' : 'font-medium'
                        }`}
                      >
                        {option.label}
                      </div>
                      {option.subtitle && (
                        <div className="text-xs text-gray-500 truncate mt-0.5">
                          {option.subtitle}
                        </div>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-tech-blue flex-shrink-0" aria-hidden="true" />
                    )}
                  </li>
                );
              })}
            </ul>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchableSelect;

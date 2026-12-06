import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  Tooltip,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import Mic from '@mui/icons-material/Mic';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import SearchIcon from '@mui/icons-material/Search';
import '../App.css';
import {
  getCitySuggestions,
  getForecastInfo,
  getWeatherInfo,
} from '../utils/weatherApi';
import {
  cleanVoiceTranscript,
  getSpeechRecognitionConstructor,
} from '../utils/voiceSearch';

const RECENT_SEARCHES_STORAGE_KEY = 'weather-app.recent-searches';
const RECENT_SEARCHES_EVENT = 'weather-app:recent-searches-updated';
const MAX_RECENT_SEARCHES = 5;

const SEARCH_TOOLTIP_SLOT_PROPS = {
  tooltip: {
    sx: {
      backgroundColor: 'rgba(24, 20, 58, 0.96)',
      border: '1px solid rgba(196, 181, 253, 0.28)',
      borderRadius: '10px',
      fontSize: '0.78rem',
      fontWeight: 500,
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
    },
  },
  arrow: {
    sx: { color: 'rgba(24, 20, 58, 0.96)' },
  },
};

const releaseRecognition = (recognition) => {
  if (!recognition) {
    return;
  }
  recognition.onstart = null;
  recognition.onresult = null;
  recognition.onerror = null;
  recognition.onend = null;
  try {
    recognition.abort();
  } catch {
    // The recognition instance may already have stopped.
  }
};

const normalizeRecentEntry = (entry) => {
  if (typeof entry === 'string') {
    const label = entry.trim();
    return label ? { label } : null;
  }
  if (!entry || typeof entry !== 'object') {
    return null;
  }
  const label = typeof entry.label === 'string' ? entry.label.trim() : '';
  if (!label) {
    return null;
  }
  return Number.isFinite(entry.lat) && Number.isFinite(entry.lon)
    ? { label, lat: entry.lat, lon: entry.lon }
    : { label };
};

const readRecentSearches = () => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const stored = window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY);
    if (!stored) {
      return [];
    }
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .map(normalizeRecentEntry)
      .filter(Boolean)
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
};

const getRegionSuffix = (option) => {
  const parts = [];
  if (
    option.state &&
    option.state.toLowerCase() !== option.name?.toLowerCase()
  ) {
    parts.push(option.state);
  }
  if (option.country) {
    parts.push(option.country);
  }
  return parts.join(', ');
};

function SearchBox({
  updateInfo,
  onSearch,
  onError,
  placeholder = 'Search city...',
  buttonLabel = 'Search',
  compact = false,
}) {
  const [city, setCity] = useState('');
  const [options, setOptions] = useState([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recentSearches, setRecentSearches] = useState(readRecentSearches);
  const recognitionRef = useRef(null);
  const isSpeechSupported = Boolean(getSpeechRecognitionConstructor());
  const isBusy = isLoading || isLocating;

  const trimmedCity = city.trim();
  const isWhitespaceOnly = city.length > 0 && trimmedCity.length === 0;
  const isTooShort = trimmedCity.length > 0 && trimmedCity.length < 2;
  const isEmptyOnSubmit = hasSubmitted && trimmedCity.length === 0;
  const hasError = isWhitespaceOnly || isTooShort || isEmptyOnSubmit;

  let helperText = '';
  if (isWhitespaceOnly) {
    helperText = 'City name cannot be only whitespace.';
  } else if (isEmptyOnSubmit) {
    helperText = 'Please enter a city name (at least 2 characters).';
  } else if (isTooShort) {
    helperText = 'City name must be at least 2 characters.';
  }

  useEffect(() => {
    if (trimmedCity.length < 2) {
      return undefined;
    }

    const controller = new AbortController();
    const timerId = setTimeout(async () => {
      const suggestions = await getCitySuggestions(trimmedCity, controller.signal);
      if (!controller.signal.aborted) {
        setOptions(suggestions);
      }
    }, 350);

    return () => {
      clearTimeout(timerId);
      controller.abort();
    };
  }, [trimmedCity]);

  useEffect(() => {
    const syncRecentSearches = () => {
      setRecentSearches(readRecentSearches());
    };

    window.addEventListener(RECENT_SEARCHES_EVENT, syncRecentSearches);
    return () => {
      window.removeEventListener(RECENT_SEARCHES_EVENT, syncRecentSearches);
    };
  }, []);

  useEffect(() => {
    return () => {
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      releaseRecognition(recognition);
    };
  }, []);

  const cancelVoiceCapture = useCallback(() => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    releaseRecognition(recognition);
    setIsListening(false);
  }, []);

  const rememberSearch = useCallback((data) => {
    const cityName = data?.city?.trim();
    if (!cityName) {
      return;
    }

    const label = data.country ? `${cityName}, ${data.country}` : cityName;
    const entry =
      Number.isFinite(data.lat) && Number.isFinite(data.lon)
        ? { label, lat: data.lat, lon: data.lon }
        : { label };

    const latest = readRecentSearches();
    const withoutDuplicate = latest.filter(
      (item) => item.label.toLowerCase() !== label.toLowerCase()
    );
    const updated = [entry, ...withoutDuplicate].slice(0, MAX_RECENT_SEARCHES);

    try {
      window.localStorage.setItem(
        RECENT_SEARCHES_STORAGE_KEY,
        JSON.stringify(updated)
      );
      window.dispatchEvent(new CustomEvent(RECENT_SEARCHES_EVENT));
    } catch {
      // Storage can be unavailable (private mode or quota); keep history in memory.
    }
    setRecentSearches(updated);
  }, []);

  const handleRemoveRecentSearch = useCallback((event, labelToRemove) => {
    event?.stopPropagation();
    event?.preventDefault();

    const latest = readRecentSearches();
    const updated = latest.filter(
      (item) => item.label.toLowerCase() !== labelToRemove.toLowerCase()
    );

    try {
      if (updated.length === 0) {
        window.localStorage.removeItem(RECENT_SEARCHES_STORAGE_KEY);
      } else {
        window.localStorage.setItem(
          RECENT_SEARCHES_STORAGE_KEY,
          JSON.stringify(updated)
        );
      }
      window.dispatchEvent(new CustomEvent(RECENT_SEARCHES_EVENT));
    } catch {
      // Storage can be unavailable (private mode or quota); keep history in memory.
    }
    setRecentSearches(updated);
  }, []);

  const handleClearRecentSearches = useCallback(() => {
    try {
      window.localStorage.removeItem(RECENT_SEARCHES_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent(RECENT_SEARCHES_EVENT));
    } catch {
      // Storage can be unavailable (private mode or quota); keep history in memory.
    }
    setRecentSearches([]);
  }, []);

  const fetchAndSubmitWeather = async (target, { allowFuzzyFallback = false } = {}) => {
    cancelVoiceCapture();
    const labelForError =
      typeof target === 'object' ? target.label || target.name : target;

    onError?.(null);
    setIsLoading(true);
    const result = await getWeatherInfo(target);
    let forecast = Array.isArray(result.data?.forecast)
      ? result.data.forecast
      : [];
    if (result.data && forecast.length === 0) {
      forecast = await getForecastInfo({
        label: result.data.city,
        name: result.data.city,
        country: result.data.country,
        lat: result.data.lat,
        lon: result.data.lon,
      });
    }

    const correctedFrom =
      allowFuzzyFallback && typeof target === 'string'
        ? result.correctedFrom ||
          (result.data?.city &&
          result.data.city.toLowerCase() !== target.trim().toLowerCase()
            ? target.trim()
            : '')
        : '';

    setIsLoading(false);

    if (result.error || !result.data) {
      onError?.({
        status: result.status,
        message: result.error,
        city: labelForError,
      });
      return;
    }

    setCity('');
    setOptions([]);
    setHasSubmitted(false);
    rememberSearch(result.data);
    (updateInfo ?? onSearch)?.(result.data, {
      forecast,
      ...(correctedFrom ? { correctedFrom } : {}),
    });
  };

  const handleRecentSearch = async (entry) => {
    if (isBusy) {
      return;
    }

    const target =
      Number.isFinite(entry.lat) && Number.isFinite(entry.lon)
        ? { label: entry.label, lat: entry.lat, lon: entry.lon }
        : entry.label;

    setHasSubmitted(false);
    await fetchAndSubmitWeather(target, {
      allowFuzzyFallback: typeof target === 'string',
    });
  };

  const handleUseMyLocation = () => {
    if (isBusy) {
      return;
    }

    if (!navigator.geolocation) {
      onError?.({
        status: 0,
        message: 'Geolocation is not supported by this browser.',
        city: 'your current location',
      });
      return;
    }

    onError?.(null);
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          await fetchAndSubmitWeather({
            label: 'My Current Location',
            lat: coords.latitude,
            lon: coords.longitude,
          });
        } finally {
          setIsLocating(false);
        }
      },
      (geoError) => {
        setIsLocating(false);
        const messages = {
          1: 'Location access is blocked. Tap the lock/settings icon in your browser address bar to allow Location, or search your city manually.',
          2: 'Unable to determine your current location right now. Please try again.',
          3: 'Getting your location timed out. Please try again.',
        };
        onError?.({
          status: 0,
          message:
            messages[geoError.code] ??
            'Unable to fetch weather for your current location.',
          city: 'your current location',
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleVoiceSearch = () => {
    if (isBusy) {
      return;
    }

    if (isListening || recognitionRef.current) {
      cancelVoiceCapture();
      return;
    }

    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      return;
    }

    onError?.(null);
    setHasSubmitted(false);

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      const cityQuery = cleanVoiceTranscript(transcript);

      recognitionRef.current = null;
      releaseRecognition(recognition);
      setIsListening(false);

      if (cityQuery.length < 2) {
        onError?.({
          status: 0,
          message: "We couldn't catch a city name. Tap the mic and try again.",
          city: 'voice search',
        });
        return;
      }

      setCity(cityQuery);
      fetchAndSubmitWeather(cityQuery, { allowFuzzyFallback: true });
    };

    recognition.onerror = (event) => {
      recognitionRef.current = null;
      releaseRecognition(recognition);
      setIsListening(false);

      if (event.error === 'aborted') {
        return;
      }
      if (event.error === 'no-speech') {
        onError?.({
          status: 0,
          message: "We didn't hear anything. Tap the mic and try again.",
          city: 'voice search',
        });
        return;
      }

      const messages = {
        'not-allowed':
          'Microphone access was denied. Please allow it and try again.',
        'service-not-allowed':
          'Voice search is unavailable right now. Please type a city instead.',
        'audio-capture':
          'No microphone was found. Please check your device and try again.',
        network:
          'Voice search needs a network connection. Please try again.',
      };

      onError?.({
        status: 0,
        message:
          messages[event.error] ??
          'Voice search failed. Please try again or type a city.',
        city: 'voice search',
      });
    };

    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      releaseRecognition(recognition);
      setIsListening(false);
    }
  };

  const handleInputChange = (_event, newInputValue, reason) => {
    setCity(newInputValue);
    if (reason === 'input' && hasSubmitted && newInputValue.trim().length >= 2) {
      setHasSubmitted(false);
    }
    if (reason === 'clear') {
      setOptions([]);
      setHasSubmitted(false);
    }
  };

  const handleOptionSelect = async (_event, selectedOption, reason) => {
    if (reason !== 'selectOption' || !selectedOption || isBusy) {
      return;
    }

    if (typeof selectedOption === 'object') {
      await fetchAndSubmitWeather(selectedOption);
      return;
    }

    const cleaned = selectedOption.trim();
    if (cleaned.length >= 2) {
      await fetchAndSubmitWeather(cleaned, { allowFuzzyFallback: true });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (isBusy || !trimmedCity || trimmedCity.length < 2) {
      return;
    }

    await fetchAndSubmitWeather(trimmedCity, { allowFuzzyFallback: true });
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      noValidate
      className="search-pill-wrapper"
      sx={{ width: '100%', maxWidth: '100%' }}
    >
      <Box className="search-pill-row">
        <Autocomplete
          freeSolo
          fullWidth
          options={trimmedCity.length < 2 ? [] : options}
          filterOptions={(x) => x}
          getOptionLabel={(option) =>
            typeof option === 'string' ? option : option.label
          }
          isOptionEqualToValue={(option, value) =>
            typeof value !== 'string' && option.label === value.label
          }
          inputValue={city}
          onInputChange={handleInputChange}
          onChange={handleOptionSelect}
          renderOption={(props, option) => {
            const { key, ...optionProps } = props;
            const regionSuffix = getRegionSuffix(option);
            return (
              <Box
                component="li"
                key={key}
                {...optionProps}
                sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}
              >
                <LocationOnIcon
                  sx={{
                    fontSize: 18,
                    color: '#C4B5FD',
                    flexShrink: 0,
                  }}
                />
                <Box component="span" sx={{ lineHeight: 1.35 }}>
                  <Box
                    component="span"
                    sx={{ fontWeight: 600, color: '#FFFFFF' }}
                  >
                    {option.name}
                  </Box>
                  {regionSuffix && (
                    <Box
                      component="span"
                      sx={{ color: '#C4B5FD', fontWeight: 400 }}
                    >
                      {`, ${regionSuffix}`}
                    </Box>
                  )}
                </Box>
              </Box>
            );
          }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                borderRadius: '20px',
                backgroundColor: 'rgba(24, 20, 58, 0.94)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                color: '#FFFFFF',
                border: '1px solid rgba(196, 181, 253, 0.28)',
                boxShadow: '0 16px 40px rgba(10, 6, 30, 0.6)',
                overflow: 'hidden',
              },
            },
            listbox: {
              sx: {
                p: 0.75,
                color: '#FFFFFF',
                '& .MuiAutocomplete-option': {
                  px: 1.75,
                  py: 1.15,
                  borderRadius: '999px',
                  fontSize: '0.95rem',
                  color: '#FFFFFF',
                  transition: 'background-color 0.18s ease',
                  '&:hover, &.Mui-focused': {
                    backgroundColor: 'rgba(168, 85, 247, 0.22)',
                  },
                  '&[aria-selected="true"]': {
                    backgroundColor: 'rgba(168, 85, 247, 0.3)',
                    '&.Mui-focused': {
                      backgroundColor: 'rgba(168, 85, 247, 0.38)',
                    },
                  },
                },
              },
            },
          }}
          sx={{
            '& .MuiAutocomplete-endAdornment': {
              position: 'static',
              transform: 'none',
              display: 'flex',
              alignItems: 'center',
              marginRight: '4px',
            },
            '& .MuiAutocomplete-clearIndicator': {
              color: 'rgba(233, 213, 255, 0.85)',
              '&:hover': {
                color: '#ffffff',
                backgroundColor: 'rgba(168, 85, 247, 0.22)',
              },
            },
            '& .MuiOutlinedInput-root, &.MuiAutocomplete-hasClearIcon .MuiOutlinedInput-root, &.MuiAutocomplete-hasPopupIcon .MuiOutlinedInput-root':
              {
                padding: { xs: '5px 6px 5px 12px', sm: '6px 8px 6px 18px' },
              },
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              fullWidth
              placeholder={
                isListening ? 'Listening... Speak a city name' : placeholder
              }
              error={hasError}
              helperText={helperText}
              variant="outlined"
              slotProps={{
                ...params.slotProps,
                htmlInput: {
                  ...params.slotProps.htmlInput,
                  'aria-label': 'City name',
                },
                input: {
                  ...params.slotProps.input,
                  startAdornment: (
                    <>
                      <InputAdornment
                        position="start"
                        sx={{ pl: { xs: 0, sm: 0.25 }, mr: { xs: 0.5, sm: 1 } }}
                      >
                        <SearchIcon
                          sx={{
                            color: 'rgba(216, 180, 254, 0.85)',
                            fontSize: { xs: 20, sm: 24 },
                          }}
                        />
                      </InputAdornment>
                      {params.slotProps.input.startAdornment}
                    </>
                  ),
                  endAdornment: (
                    <>
                      {params.slotProps.input.endAdornment}
                      {isSpeechSupported && (
                        <InputAdornment position="end" sx={{ ml: 0 }}>
                          <Tooltip
                            title={
                              isListening
                                ? 'Stop voice search'
                                : 'Search by voice'
                            }
                            arrow
                            slotProps={SEARCH_TOOLTIP_SLOT_PROPS}
                          >
                            <Box component="span" className="voice-search-wrap">
                              <IconButton
                                type="button"
                                className={`voice-search-button${
                                  isListening ? ' is-listening' : ''
                                }`}
                                aria-label={
                                  isListening
                                    ? 'Stop voice search'
                                    : 'Search by voice'
                                }
                                aria-pressed={isListening}
                                onClick={handleVoiceSearch}
                                disabled={isBusy}
                              >
                                <Mic sx={{ fontSize: 20 }} />
                              </IconButton>
                            </Box>
                          </Tooltip>
                        </InputAdornment>
                      )}
                      <InputAdornment position="end" sx={{ ml: 0 }}>
                        <Button
                          type="submit"
                          variant="contained"
                          disableElevation
                          disabled={isBusy}
                          className="search-pill-button"
                          sx={{
                            borderRadius: '999px',
                            padding: {
                              xs: '8px 16px',
                              sm: compact ? '9px 18px' : '10px 24px',
                            },
                            fontSize: { xs: '14px', sm: '0.875rem' },
                            minWidth: 0,
                            textTransform: 'none',
                            fontWeight: 600,
                            color: '#ffffff',
                            flexShrink: 0,
                            background:
                              'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                            transition:
                              'transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease',
                            '&:hover': {
                              background:
                                'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                              transform: 'translateY(-1px)',
                              boxShadow: '0 4px 16px rgba(139, 92, 246, 0.45)',
                              filter: 'brightness(1.06)',
                            },
                            '&.Mui-disabled': {
                              color: 'rgba(255, 255, 255, 0.6)',
                              background: 'rgba(139, 92, 246, 0.35)',
                            },
                          }}
                        >
                          {isLoading ? 'Searching...' : buttonLabel}
                        </Button>
                      </InputAdornment>
                    </>
                  ),
                },
                formHelperText: {
                  sx: {
                    mx: 2.5,
                    mt: 1,
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    color: hasError ? '#fca5a5' : 'rgba(255, 255, 255, 0.75)',
                  },
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '999px',
                  backgroundColor: 'rgba(255, 255, 255, 0.07)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  border: '1px solid rgba(196, 181, 253, 0.25)',
                  boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.15)',
                  color: '#ffffff',
                  padding: { xs: '5px 6px 5px 12px', sm: '6px 8px 6px 18px' },
                  transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
                  '& fieldset': {
                    border: 'none',
                  },
                  '&:hover': {
                    borderColor: 'rgba(196, 181, 253, 0.45)',
                  },
                  '&:focus-within': {
                    borderColor: '#A855F7',
                    boxShadow:
                      'inset 0 1px 1px rgba(255, 255, 255, 0.15), 0 0 24px rgba(168, 85, 247, 0.35)',
                  },
                  '&.Mui-error': {
                    borderColor: 'rgba(248, 113, 113, 0.75)',
                  },
                },
                '& .MuiOutlinedInput-root .MuiAutocomplete-input': {
                  color: '#ffffff',
                  padding: { xs: '6px 2px', sm: '6px 6px' },
                  fontSize: { xs: '0.92rem', sm: '1rem' },
                  '&::placeholder': {
                    color: 'rgba(255, 255, 255, 0.65)',
                    opacity: 1,
                  },
                },
              }}
            />
          )}
        />
        <Tooltip
          title="Use my current location"
          arrow
          slotProps={{
            tooltip: {
              sx: {
                backgroundColor: 'rgba(24, 20, 58, 0.96)',
                border: '1px solid rgba(196, 181, 253, 0.28)',
                borderRadius: '10px',
                fontSize: '0.78rem',
                fontWeight: 500,
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              },
            },
            arrow: {
              sx: { color: 'rgba(24, 20, 58, 0.96)' },
            },
          }}
        >
          <Box component="span" className="geolocate-button-wrap">
            <IconButton
              type="button"
              className="geolocate-button"
              aria-label="Use my current location"
              onClick={handleUseMyLocation}
              disabled={isBusy}
            >
              {isLocating ? (
                <CircularProgress
                  size={20}
                  thickness={5}
                  sx={{ color: '#E9D5FF' }}
                />
              ) : (
                <MyLocationIcon sx={{ fontSize: 22 }} />
              )}
            </IconButton>
          </Box>
        </Tooltip>
      </Box>

      {recentSearches.length > 0 && (
        <Box
          className="search-history"
          aria-label="Recent city searches"
        >
          <Box component="span" className="search-history-label">
            <HistoryRoundedIcon sx={{ fontSize: 14 }} />
            Recent
          </Box>
          {recentSearches.map((entry) => (
            <Chip
              key={entry.label}
              label={entry.label}
              size="small"
              clickable
              onClick={() => handleRecentSearch(entry)}
              onDelete={(event) => handleRemoveRecentSearch(event, entry.label)}
              deleteIcon={
                <CloseRoundedIcon
                  aria-label={`Remove ${entry.label} from recent searches`}
                />
              }
              className="search-history-chip"
              disabled={isBusy}
            />
          ))}
          <Button
            type="button"
            size="small"
            onClick={handleClearRecentSearches}
            disabled={isBusy}
            className="search-history-clear"
            aria-label="Clear all recent searches"
          >
            Clear
          </Button>
        </Box>
      )}
    </Box>
  );
}

export default SearchBox;

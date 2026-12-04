import { useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  InputAdornment,
  TextField,
} from '@mui/material';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { getCitySuggestions, getWeatherInfo } from '../utils/weatherApi';

function SearchBox({
  updateInfo,
  onSearch,
  onError,
  placeholder = 'Search city...',
  buttonLabel = 'Search',
}) {
  const [city, setCity] = useState('');
  const [options, setOptions] = useState([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

  const fetchAndSubmitWeather = async (target, { allowFuzzyFallback = false } = {}) => {
    const labelForError =
      typeof target === 'object' ? target.label || target.name : target;

    onError?.(null);
    setIsLoading(true);
    let result = await getWeatherInfo(target);
    let correctedFrom = '';

    // Auto-resolve misspelled direct submissions via fuzzy Geocoding fallback on 404
    if (result.status === 404 && allowFuzzyFallback && typeof target === 'string') {
      const fuzzyMatches = await getCitySuggestions(target);
      if (fuzzyMatches.length > 0) {
        const bestMatch = fuzzyMatches[0];
        const fallbackResult = await getWeatherInfo(bestMatch);
        if (fallbackResult.data) {
          result = fallbackResult;
          if (
            fallbackResult.data.city?.toLowerCase() !== target.trim().toLowerCase()
          ) {
            correctedFrom = target.trim();
          }
        }
      }
    }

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
    (updateInfo ?? onSearch)?.(
      result.data,
      correctedFrom ? { correctedFrom } : undefined
    );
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
    if (reason !== 'selectOption' || !selectedOption) {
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

    if (!trimmedCity || trimmedCity.length < 2) {
      return;
    }

    await fetchAndSubmitWeather(trimmedCity, { allowFuzzyFallback: true });
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      noValidate
      sx={{ width: '100%' }}
    >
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
          return (
            <Box
              component="li"
              key={key}
              {...optionProps}
              sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}
            >
              <LocationOnOutlinedIcon
                sx={{
                  fontSize: 18,
                  color: 'rgba(216, 180, 254, 0.85)',
                  flexShrink: 0,
                }}
              />
              <span>{option.label}</span>
            </Box>
          );
        }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              borderRadius: '20px',
              backgroundColor: 'rgba(30, 27, 75, 0.92)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              color: '#FFFFFF',
              border: '1px solid rgba(216, 180, 254, 0.35)',
              boxShadow: '0 16px 40px rgba(10, 6, 30, 0.55)',
              overflow: 'hidden',
            },
          },
          listbox: {
            sx: {
              py: 0.75,
              color: '#FFFFFF',
              '& .MuiAutocomplete-option': {
                px: 2.5,
                py: 1.25,
                fontSize: '0.95rem',
                color: '#FFFFFF',
                transition: 'background-color 0.15s ease',
                '&:hover, &.Mui-focused': {
                  backgroundColor: 'rgba(168, 85, 247, 0.25)',
                },
                '&[aria-selected="true"]': {
                  backgroundColor: 'rgba(168, 85, 247, 0.35)',
                  '&.Mui-focused': {
                    backgroundColor: 'rgba(168, 85, 247, 0.45)',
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
              backgroundColor: 'rgba(168, 85, 247, 0.2)',
            },
          },
          '& .MuiOutlinedInput-root, &.MuiAutocomplete-hasClearIcon .MuiOutlinedInput-root, &.MuiAutocomplete-hasPopupIcon .MuiOutlinedInput-root':
            {
              paddingRight: '6px',
            },
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            fullWidth
            placeholder={placeholder}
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
                    <InputAdornment position="start" sx={{ pl: 0.75 }}>
                      <SearchIcon sx={{ color: 'rgba(216, 180, 254, 0.85)' }} />
                    </InputAdornment>
                    {params.slotProps.input.startAdornment}
                  </>
                ),
                endAdornment: (
                  <>
                    {params.slotProps.input.endAdornment}
                    <InputAdornment position="end" sx={{ ml: 0 }}>
                      <Button
                        type="submit"
                        variant="contained"
                        disableElevation
                        disabled={isLoading}
                        sx={{
                          borderRadius: '9999px',
                          px: 3,
                          py: 1,
                          textTransform: 'none',
                          fontWeight: 600,
                          color: '#ffffff',
                          flexShrink: 0,
                          background:
                            'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
                          boxShadow: '0 4px 16px rgba(168, 85, 247, 0.35)',
                          '&:hover': {
                            background:
                              'linear-gradient(135deg, #c084fc 0%, #9333ea 100%)',
                          },
                          '&.Mui-disabled': {
                            color: 'rgba(255, 255, 255, 0.6)',
                            background: 'rgba(168, 85, 247, 0.35)',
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
                borderRadius: '9999px',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                color: '#ffffff',
                padding: '6px 6px 6px 14px',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                '& fieldset': {
                  borderColor: 'rgba(216, 180, 254, 0.45)',
                  borderWidth: '1px',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(216, 180, 254, 0.75)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#d8b4fe',
                  borderWidth: '1.5px',
                },
                '&.Mui-focused': {
                  boxShadow: '0 0 20px rgba(192, 132, 252, 0.25)',
                },
                '&.Mui-error fieldset': {
                  borderColor: 'rgba(248, 113, 113, 0.75)',
                },
              },
              '& .MuiOutlinedInput-root .MuiAutocomplete-input': {
                color: '#ffffff',
                padding: '8px 6px',
                '&::placeholder': {
                  color: 'rgba(255, 255, 255, 0.65)',
                  opacity: 1,
                },
              },
            }}
          />
        )}
      />
    </Box>
  );
}

export default SearchBox;

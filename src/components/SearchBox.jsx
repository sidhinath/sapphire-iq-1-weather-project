import { useState } from 'react';
import {
  Box,
  Button,
  InputAdornment,
  TextField,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { getWeatherInfo } from '../utils/weatherApi';

function SearchBox({
  updateInfo,
  onSearch,
  onError,
  placeholder = 'Search city...',
  buttonLabel = 'Search',
}) {
  const [city, setCity] = useState('');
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

  const handleChange = (event) => {
    setCity(event.target.value);
    if (hasSubmitted && event.target.value.trim().length >= 2) {
      setHasSubmitted(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (!trimmedCity || trimmedCity.length < 2) {
      return;
    }

    onError?.(null);
    setIsLoading(true);
    const result = await getWeatherInfo(trimmedCity);
    setIsLoading(false);

    if (result.error || !result.data) {
      onError?.({
        status: result.status,
        message: result.error,
        city: trimmedCity,
      });
      return;
    }

    setCity('');
    setHasSubmitted(false);
    (updateInfo ?? onSearch)?.(result.data);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      noValidate
      sx={{ width: '100%' }}
    >
      <TextField
        fullWidth
        value={city}
        onChange={handleChange}
        placeholder={placeholder}
        error={hasError}
        helperText={helperText}
        variant="outlined"
        slotProps={{
          htmlInput: {
            'aria-label': 'City name',
          },
          input: {
            startAdornment: (
              <InputAdornment position="start" sx={{ pl: 0.75 }}>
                <SearchIcon sx={{ color: 'rgba(216, 180, 254, 0.85)' }} />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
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
            pr: 0.75,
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
          '& .MuiOutlinedInput-input': {
            color: '#ffffff',
            py: 1.5,
            '&::placeholder': {
              color: 'rgba(255, 255, 255, 0.65)',
              opacity: 1,
            },
          },
        }}
      />
    </Box>
  );
}

export default SearchBox;

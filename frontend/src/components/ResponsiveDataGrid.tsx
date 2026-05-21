import React, { useRef, useState, useEffect } from 'react';
import { DataGrid, DataGridProps } from '@mui/x-data-grid';
import { Box, IconButton, useTheme } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import { useIsMobile, useIsTablet } from '../hooks';

interface ResponsiveDataGridProps extends DataGridProps {
  showScrollIndicators?: boolean;
}

/**
 * Responsive wrapper for MUI DataGrid with horizontal scroll indicators
 * and touch-optimized settings for mobile/tablet devices
 */
export const ResponsiveDataGrid: React.FC<ResponsiveDataGridProps> = ({
  showScrollIndicators = true,
  pageSizeOptions,
  density,
  ...props
}) => {
  const theme = useTheme();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftIndicator, setShowLeftIndicator] = useState(false);
  const [showRightIndicator, setShowRightIndicator] = useState(false);

  // Responsive page size options
  const responsivePageSizeOptions = pageSizeOptions || 
    (isMobile ? [5, 10, 25] : [5, 10, 25, 50, 100]);

  // Responsive density
  const responsiveDensity = density || 
    (isMobile ? 'compact' : isTablet ? 'standard' : 'standard');

  // Check if content is scrollable and update indicators
  const checkScroll = React.useCallback(() => {
    if (!scrollContainerRef.current || !showScrollIndicators) return;

    const container = scrollContainerRef.current.querySelector('.MuiDataGrid-virtualScroller');
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    const isScrollable = scrollWidth > clientWidth;

    setShowLeftIndicator(isScrollable && scrollLeft > 10);
    setShowRightIndicator(isScrollable && scrollLeft < scrollWidth - clientWidth - 10);
  }, [showScrollIndicators]);

  useEffect(() => {
    const container = scrollContainerRef.current?.querySelector('.MuiDataGrid-virtualScroller');
    if (!container) return;

    // Initial check
    checkScroll();

    // Listen for scroll events
    container.addEventListener('scroll', checkScroll);
    
    // Listen for resize events
    const resizeObserver = new ResizeObserver(checkScroll);
    resizeObserver.observe(container);

    return () => {
      container.removeEventListener('scroll', checkScroll);
      resizeObserver.disconnect();
    };
  }, [showScrollIndicators, checkScroll]);

  const scrollLeft = () => {
    const container = scrollContainerRef.current?.querySelector('.MuiDataGrid-virtualScroller');
    if (container) {
      container.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    const container = scrollContainerRef.current?.querySelector('.MuiDataGrid-virtualScroller');
    if (container) {
      container.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  return (
    <Box
      ref={scrollContainerRef}
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
      }}
    >
      <DataGrid
        {...props}
        pageSizeOptions={responsivePageSizeOptions}
        density={responsiveDensity}
        sx={{
          ...props.sx,
          // Ensure horizontal scrolling is enabled
          '& .MuiDataGrid-virtualScroller': {
            overflowX: 'auto',
            '&::-webkit-scrollbar': {
              height: isMobile ? 4 : 8,
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)',
              borderRadius: 4,
              '&:hover': {
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
              },
            },
          },
          // Touch-friendly cell padding on mobile
          '& .MuiDataGrid-cell': {
            padding: isMobile ? '8px 4px' : '8px 16px',
            fontSize: isMobile ? '0.875rem' : '1rem',
          },
          // Touch-friendly column headers
          '& .MuiDataGrid-columnHeader': {
            padding: isMobile ? '8px 4px' : '8px 16px',
            fontSize: isMobile ? '0.875rem' : '1rem',
          },
        }}
      />

      {/* Left scroll indicator */}
      {showScrollIndicators && showLeftIndicator && (
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 10,
            background: `linear-gradient(to right, ${
              theme.palette.mode === 'dark' 
                ? 'rgba(30, 30, 30, 0.95)' 
                : 'rgba(255, 255, 255, 0.95)'
            }, transparent)`,
            height: '100%',
            width: 60,
            display: 'flex',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <IconButton
            onClick={scrollLeft}
            size="small"
            sx={{
              pointerEvents: 'auto',
              ml: 0.5,
              bgcolor: theme.palette.background.paper,
              boxShadow: 1,
              '&:hover': {
                bgcolor: theme.palette.action.hover,
              },
            }}
          >
            <ChevronLeft />
          </IconButton>
        </Box>
      )}

      {/* Right scroll indicator */}
      {showScrollIndicators && showRightIndicator && (
        <Box
          sx={{
            position: 'absolute',
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 10,
            background: `linear-gradient(to left, ${
              theme.palette.mode === 'dark' 
                ? 'rgba(30, 30, 30, 0.95)' 
                : 'rgba(255, 255, 255, 0.95)'
            }, transparent)`,
            height: '100%',
            width: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            pointerEvents: 'none',
          }}
        >
          <IconButton
            onClick={scrollRight}
            size="small"
            sx={{
              pointerEvents: 'auto',
              mr: 0.5,
              bgcolor: theme.palette.background.paper,
              boxShadow: 1,
              '&:hover': {
                bgcolor: theme.palette.action.hover,
              },
            }}
          >
            <ChevronRight />
          </IconButton>
        </Box>
      )}
    </Box>
  );
};

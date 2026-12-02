import { usePointSelection } from './hooks/usePointSelection'
import { useEffect, useMemo } from 'react'
import Scene3D from './components/Scene3D'
import TissueLegend from './components/TissueLegend'
import FirstVisitHint from './components/FirstVisitHint'
import { useFirstVisitHint } from './hooks/useFirstVisitHint'
import CoordinatesDisplay from './components/CoordinatesDisplay'
import PinnedPointsDisplay from './components/PinnedPointsDisplay'
import { ECGDisplay } from './components/ECGVisualization/ECGDisplay'
import { useECGStreamingSimulator } from './hooks/useECGStreamingSimulator'
import { generateECGData } from './utils/ecgGenerator'
import { ECG_STREAMING_CONFIG } from './constants/ecgStreamingConfig'
import { useIsMobile, useIsTouch } from './hooks/useMediaQuery'
import './App.css'

function App() {
  // Phone layout below the breakpoint; on touch screens a tap replaces hover
  const isMobile = useIsMobile()
  const isTouch = useIsTouch()

  // Use custom hook to manage point selection, hover, and pinning states
  // This separates business logic from presentation
  const {
    selectedPoint,
    hoveredPoint,
    pinnedPoints,
    handleSelectPoint,
    handleHoverPoint,
    handlePinPoint,
    handleDeselectPoint,
    handleUnpinPoint,
  } = usePointSelection({ hoverEnabled: !isTouch })

  // First-visit hint: hidden for good after ✕ or once the visitor has selected a point
  const { visible: hintVisible, dismiss: dismissHint } = useFirstVisitHint()
  useEffect(() => {
    if (selectedPoint && hintVisible) dismissHint()
  }, [selectedPoint, hintVisible, dismissHint])

  // Generate ECG dataset once
  const ecgDataset = useMemo(() => {
    return generateECGData(
      300,  // 5 minutes
      ECG_STREAMING_CONFIG.SAMPLING_RATE,
      60    // 60 BPM
    );
  }, []);

  // ECG streaming configuration
  const streamConfig = {
    batchSize: ECG_STREAMING_CONFIG.BATCH_SIZE,
    batchInterval: ECG_STREAMING_CONFIG.BATCH_INTERVAL,
    bufferMaxSize: ECG_STREAMING_CONFIG.BUFFER_MAX_SIZE,
    bufferMaxDuration: ECG_STREAMING_CONFIG.BUFFER_MAX_DURATION,
  };

  // Simulate real-time ECG streaming
  const {
    buffer: ecgBuffer,
    isStreaming: ecgIsStreaming,
    progress: ecgProgress,
    startStreaming: ecgStartStreaming,
    stopStreaming: ecgStopStreaming,
    resetStream: ecgResetStream
  } = useECGStreamingSimulator(ecgDataset, streamConfig);

  return (
    <div className="app-container">
      <Scene3D
        onSelectPoint={handleSelectPoint}
        onHoverPoint={handleHoverPoint}
        selectedPoint={selectedPoint}
        hoveredPoint={hoveredPoint}
        pinnedPoints={pinnedPoints}
        tapToSelect={isTouch}
      />
      <ECGDisplay
        buffer={ecgBuffer}
        isStreaming={ecgIsStreaming}
        progress={ecgProgress}
        onStart={ecgStartStreaming}
        onStop={ecgStopStreaming}
        onReset={ecgResetStream}
        maxBufferSize={streamConfig.bufferMaxSize}
        compact={isMobile}
        below={<TissueLegend variant="row" />}
      />
      {isMobile ? (
        // Phone: hint, pinned chips and the point's bottom sheet, stacked at the bottom of the screen
        <div className="mobile-bottom">
          {hintVisible && <FirstVisitHint touch={isTouch} variant="inline" onDismiss={dismissHint} />}
          <PinnedPointsDisplay
            pinnedPoints={pinnedPoints}
            onUnpin={handleUnpinPoint}
            variant="chips"
          />
          <CoordinatesDisplay
            point={selectedPoint}
            onPin={handlePinPoint}
            onDeselect={handleDeselectPoint}
            variant="sheet"
          />
        </div>
      ) : (
        <>
          <CoordinatesDisplay
            point={selectedPoint}
            onPin={handlePinPoint}
            onDeselect={handleDeselectPoint}
          />
          <PinnedPointsDisplay
            pinnedPoints={pinnedPoints}
            onUnpin={handleUnpinPoint}
          />
          <TissueLegend />
          {hintVisible && <FirstVisitHint touch={isTouch} onDismiss={dismissHint} />}
        </>
      )}
    </div>
  )
}

export default App

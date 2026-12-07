// Who you play against and with which colour. Options are written out by hand (no .map()).
function GameSettings({ opponent, playerColor, onOpponentChange, onColorChange }) {
  let colorPicker = null
  if (opponent !== 'human') {
    colorPicker = (
      <label className="setting">
        <span>You play</span>
        <select value={playerColor} onChange={(event) => onColorChange(event.target.value)}>
          <option value="w">White</option>
          <option value="b">Black</option>
        </select>
      </label>
    )
  }

  return (
    <div className="settings">
      <label className="setting">
        <span>Opponent</span>
        <select value={opponent} onChange={(event) => onOpponentChange(event.target.value)}>
          <option value="human">Friend (1 screen)</option>
          <option value="bot500">Bot 500</option>
          <option value="bot1500">Bot 1500</option>
          <option value="bot2000">Bot 2000</option>
        </select>
      </label>
      {colorPicker}
    </div>
  )
}

export default GameSettings

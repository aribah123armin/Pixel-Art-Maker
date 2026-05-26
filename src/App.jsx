import { useState, useRef } from "react";
import html2canvas from "html2canvas";
import gifshot from "gifshot";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";

export default function App() {

  const [showSaveMenu, setShowSaveMenu] = useState(false);
  const [gridSize, setGridSize] = useState(16);
  const [cellSize, setCellSize] = useState(25);

  const createGrid = (size) =>
    Array(size).fill().map(() =>
      Array(size).fill("#ffffff")
    );
  const [grid, setGrid] = useState(createGrid(16));

  const [selectedColor, setSelectedColor] = useState("#ff69b4");
  const [isErasing, setIsErasing] = useState(false);
  const canvasRef = useRef(null);
  const [frames, setFrames] = useState([
    {
      id: crypto.randomUUID(),
      grid: createGrid(16),
    },
  ]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const paintCell = (row, col) => {
    const updatedFrames = [...frames];

    const newGrid = updatedFrames[currentFrame].grid.map((r) => [...r]);

    newGrid[row][col] = isErasing
      ? "#ffffff"
      : selectedColor;

    updatedFrames[currentFrame].grid = newGrid;

    setFrames(updatedFrames);
    setGrid(newGrid);
  };
  const saveAsPNG = async () => {
    const canvas = await html2canvas(canvasRef.current);

    const link = document.createElement("a");
    link.download = "pixel-art.png";
    link.href = canvas.toDataURL();
    link.click();
  };
  const saveAsGIF = async () => {
    const images = [];

    for (let i = 0; i < frames.length; i++) {
      setGrid(frames[i].grid);

      // wait for React to render frame
      await new Promise((resolve) => setTimeout(resolve, 200));

      const canvas = await html2canvas(canvasRef.current);

      images.push(canvas.toDataURL("image/png"));
    }

    gifshot.createGIF(
      {
        images: images,
        gifWidth: gridSize * cellSize,
        gifHeight: gridSize * cellSize,
        interval: 0.3,
      },
      function (obj) {
        if (!obj.error) {
          const link = document.createElement("a");

          link.href = obj.image;
          link.download = "pixel-animation.gif";

          link.click();
        }
      }
    );

    // restore current frame
    setGrid(frames[currentFrame].grid);
  };

  const addFrame = () => {
    const newFrame = {
      id: crypto.randomUUID(),
      grid: createGrid(gridSize),
    };

    setFrames([...frames, newFrame]);
  };
  const duplicateFrame = () => {
    const updatedFrames = [...frames];

    const copiedFrame = {
      id: crypto.randomUUID(),
      grid: frames[currentFrame].grid.map((row) => [...row]),
    };

    updatedFrames.splice(currentFrame + 1, 0, copiedFrame);

    const newCurrentFrame = currentFrame + 1;

    setFrames(updatedFrames);
    setCurrentFrame(newCurrentFrame);
    setGrid(copiedFrame.grid);
  };
  const deleteFrame = () => {
    if (frames.length <= 1) return;

    const updatedFrames = frames.filter((_, index) => index !== currentFrame);

    let newCurrentFrame = currentFrame;

    // if last frame was deleted, move back one step
    if (currentFrame >= updatedFrames.length) {
      newCurrentFrame = updatedFrames.length - 1;
    }

    setFrames(updatedFrames);
    setCurrentFrame(newCurrentFrame);
    setGrid(updatedFrames[newCurrentFrame].grid);
  };
  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(frames);

    const [reorderedItem] = items.splice(
      result.source.index,
      1
    );

    items.splice(
      result.destination.index,
      0,
      reorderedItem
    );

    setFrames(items);

    // update current frame
    setCurrentFrame(result.destination.index);

    setGrid(items[result.destination.index].grid);
  };
  const playAnimation = () => {
    if (isPlaying) return;

    setIsPlaying(true);

    let index = 0;

    const interval = setInterval(() => {
      setGrid(frames[index].grid);

      index++;

      if (index >= frames.length) {
        index = 0;
      }
    }, 300);

    setTimeout(() => {
      clearInterval(interval);
      setIsPlaying(false);
      setGrid(frames[currentFrame].grid);
    }, frames.length * 300);
  };

  return (
    <div
      style={{
        background: "#ffeef8",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "20px",
        fontFamily: "Comic Sans MS",
      }}

    >
      <h1 style={{ color: "#ff4fa3" }}>
        🎨 Pixel Art Maker
      </h1>
      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "20px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <div>
          <p>Canvas Size</p>

          <input
            type="range"
            min="8"
            max="32"
            value={gridSize}
            onChange={(e) => {
              const newSize = Number(e.target.value);
              setGridSize(newSize);
              setGrid(createGrid(newSize));
            }}
          />

          <p>{gridSize} x {gridSize}</p>
        </div>

        <div>
          <p>Pixel Size</p>

          <input
            type="range"
            min="10"
            max="40"
            value={cellSize}
            onChange={(e) =>
              setCellSize(Number(e.target.value))
            }
          />

          <p>{cellSize}px</p>
        </div>
      </div>

      <input
        type="color"
        value={selectedColor}
        onChange={(e) => setSelectedColor(e.target.value)}
        style={{
          width: "60px",
          height: "60px",
          border: "none",
          marginBottom: "20px",
          cursor: "pointer",
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "20px",
          flexWrap: "wrap",
        }}
      ><button
        onClick={playAnimation}
        style={{
          marginBottom: "20px",
          padding: "10px 20px",
          border: "none",
          borderRadius: "10px",
          background: "#f59e0b",
          color: "white",
          fontWeight: "bold",
          cursor: "pointer",

        }}
      >
          Play Animation ▶
        </button>
        <div style={{ position: "relative", display: "inline-block" }}>
          <button
            onClick={() => setShowSaveMenu(!showSaveMenu)}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              background: "#8b5cf6",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Save ⬇
          </button>

          {showSaveMenu && (
            <div
              style={{
                position: "absolute",
                top: "45px",
                left: 0,
                background: "white",
                borderRadius: "10px",
                boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
                overflow: "hidden",
              }}
            >
              <button
                onClick={() => {
                  saveAsPNG();
                  setShowSaveMenu(false);
                }}
                style={{
                  display: "block",
                  padding: "10px",
                  width: "140px",
                  color: "black",
                  fontWeight: "bold",
                  border: "none",
                  background: "white",
                  cursor: "pointer",
                }}
              >
                PNG 📸
              </button>

              <button
                onClick={() => {
                  saveAsGIF();
                  setShowSaveMenu(false);
                }}
                style={{
                  display: "block",
                  padding: "10px",
                  width: "140px",
                  color: "black",
                  fontWeight: "bold",
                  border: "none",
                  background: "white",
                  cursor: "pointer",
                }}
              >
                GIF 🎞
              </button>
            </div>
          )}
        </div>
        <button
          onClick={() => {
            const updatedFrames = [...frames];

            const emptyGrid = createGrid(gridSize);

            updatedFrames[currentFrame].grid = emptyGrid;

            setFrames(updatedFrames);

            setGrid(emptyGrid);
          }}
          style={{
            marginBottom: "20px",
            padding: "10px 20px",
            border: "none",
            borderRadius: "10px",
            background: "#ff69b4",
            color: "white",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Clear Canvas
        </button>
        <button
          onClick={() => setIsErasing(!isErasing)}
          style={{
            marginBottom: "20px",
            padding: "10px 20px",
            border: "none",
            borderRadius: "10px",
            background: isErasing ? "#999" : "#ffb6d9",
            color: "white",
            fontWeight: "bold",
            cursor: "pointer",

          }}
        >
          {isErasing ? "Drawing Mode 🎨" : "Eraser 🤍"}
        </button>

        <button
          onClick={addFrame}
          style={{
            marginBottom: "20px",
            padding: "10px 20px",
            border: "none",
            borderRadius: "10px",
            background: "#22c55e",
            color: "white",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Add Frame 🎞️
        </button>
        <button
          onClick={duplicateFrame}
          style={{
            marginBottom: "20px",
            padding: "10px 20px",
            border: "none",
            borderRadius: "10px",
            background: "#3b82f6",
            color: "white",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Duplicate Frame 📄
        </button>
        {frames.length > 1 && (
          <button
            onClick={deleteFrame}
            style={{
              marginBottom: "20px",
              padding: "10px 20px",
              border: "none",
              borderRadius: "10px",
              background: "#ef4444",
              color: "white",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Delete Frame 🗑️
          </button>
        )}


        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="frames" direction="horizontal">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                style={{
                  display: "flex",
                  gap: "10px",
                  marginBottom: "20px",
                  flexWrap: "wrap",
                }}
              >
                {frames.map((frame, index) => (
                  <Draggable
                    key={frame.id}
                    draggableId={frame.id}
                    index={index}
                  >
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        style={{
                          ...provided.draggableProps.style,
                        }}
                      >
                        <div
                          onClick={() => {
                            setCurrentFrame(index);
                            setGrid(frames[index].grid);
                          }}
                          style={{
                            padding: "10px 15px",
                            borderRadius: "10px",
                            border: "none",
                            background:
                              currentFrame === index
                                ? "#ff69b4"
                                : "#ffc0cb",
                            color: "white",
                            cursor: "grab",
                            fontWeight: "bold",
                          }}
                        >
                          Frame {index + 1}
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}

                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
      <div
        ref={canvasRef}
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${gridSize}, ${cellSize}px)`,
          gap: "2px",
          background: "#ffb6d9",
          padding: "10px",
          borderRadius: "12px",
        }}
      >
        {grid.map((row, rowIndex) =>
          row.map((color, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              onMouseDown={() => paintCell(rowIndex, colIndex)}
              onMouseEnter={(e) => {
                if (e.buttons === 1) {
                  paintCell(rowIndex, colIndex);
                }
              }}
              style={{
                width: `${cellSize}px`,
                height: `${cellSize}px`,
                background: color,
                border: "1px solid #ffd1e6",
                cursor: "pointer",
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}
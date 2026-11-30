import React, { useRef, useEffect, useLayoutEffect, useState } from "react";
import "./App.css";
import { UNLOCK_ALL_DAYS, PREVIEW_DAY } from "./config";

const dayBackgrounds = {
  20: `${process.env.PUBLIC_URL}/images/day2.png`,
  4: `${process.env.PUBLIC_URL}/images/day3.png`,
  6: `${process.env.PUBLIC_URL}/images/day4.png`,
  23: `${process.env.PUBLIC_URL}/images/day5.png`,
  12: `${process.env.PUBLIC_URL}/images/day6.png`,
  1: `${process.env.PUBLIC_URL}/images/day7.png`,
  16: `${process.env.PUBLIC_URL}/images/day10.png`,
  24: `${process.env.PUBLIC_URL}/images/day11.png`,
  21: `${process.env.PUBLIC_URL}/images/day9.png`,
};

const dayBackgroundPositions = {
  20: "top left",
  6: "left bottom",
  12: "center top",
  16: "center top",
  24: "left bottom",
};

const daySizeClasses = {
  1: "day--wide",
  2: "day--medium",
  3: "day--large",
  4: "day--wide",
  5: "day--medium",
  6: "day--large",
  7: "day--medium",
  8: "day--medium",
  9: "day--wide",
  10: "day--tall",
  11: "day--tall",
  12: "day--wide",
  13: "day--wide",
  14: "day--wide",
  15: "day--large",
  16: "day--large",
  17: "day--medium",
  18: "day--medium",
  19: "day--wide",
  20: "day--large",
  21: "day--tall",
  22: "day--tall",
  23: "day--large",
  24: "day--large",
};

const dayColors = {
  1: "rgba(255, 151, 161, 0.85)",
  2: "rgba(255, 206, 99, 0.81)",
  3: "rgba(202, 225, 255, 0.5)",
  4: "rgba(255, 236, 179, 0.6)",
  5: "rgba(191, 239, 255, 0.8)",
  6: "rgba(255, 224, 178, 0.5)",
  7: "rgba(163, 228, 255, 0.7)",
  8: "rgba(255, 239, 186, 0.5)",
  9: "rgba(135, 206, 250, 0.6)",
  10: "rgba(255, 176, 158, 0.8)",
  11: "rgba(176, 224, 230, 0.7)",
  12: "rgba(255, 236, 179, 0.8)",
  13: "hsla(39, 100%, 75%, 0.78)",
  14: "rgba(100, 149, 237, 0.5)",
  15: "rgba(255, 205, 210, 0.6)",
  16: "rgba(202, 225, 255, 0.5)",
  17: "rgba(191, 239, 255, 0.7)",
  18: "rgba(163, 228, 255, 0.5)",
  19: "rgba(255, 224, 178, 0.8)",
  20: "rgba(255, 205, 210, 0.6)",
  21: "rgba(135, 206, 250, 0.7)",
  22: "rgba(255, 239, 186, 0.6)",
  23: "rgba(176, 224, 230, 0.5)",
  24: "rgba(255, 205, 210, 0.8)",
};

const dayColorsVibrant = {
  1: "rgba(244, 67, 54, 1)",
  2: "rgb(255, 169, 39)",
  3: "rgba(30, 144, 255, 1)",
  4: "rgba(255, 0, 89, 0.68)",
  5: "rgba(0, 160, 213, 1)",
  6: "rgba(255, 193, 7, 1)",
  7: "rgb(32, 136, 226)",
  8: "rgba(255, 199, 59, 1)",
  9: "rgba(65, 105, 225, 1)",
  10: "rgba(244, 67, 54, 1)",
  11: "rgba(30, 144, 255, 1)",
  12: "rgba(245, 163, 0, 1)",
  13: "rgba(255, 193, 7, 1)",
  14: "rgba(0, 191, 255, 1)",
  15: "rgba(244, 67, 54, 1)",
  16: "rgba(0, 160, 213, 1)",
  17: "rgba(30, 144, 255, 1)",
  18: "rgba(70, 130, 180, 1)",
  19: "rgba(255, 193, 7, 1)",
  20: "rgba(244, 67, 54, 1)",
  21: "rgba(65, 105, 225, 1)",
  22: "rgba(255, 177, 22, 1)",
  23: "rgba(30, 144, 255, 1)",
  24: "rgba(244, 67, 54, 1)",
};

// Accent color for the number in the task text.
const dayAmountColors = {
  1: "#ffe066",
  2: "#00a19a",
  3: "#ffd23f",
  4: "#ffe08a",
  5: "#ffcf5c",
  6: "#f44336",
  7: "#ffd8a8",
  8: "#1fa045",
  9: "#ffd700",
  10: "#ffe066",
  11: "#ffd23f",
  12: "#00a19a",
  13: "#ff5a36",
  14: "#fff07a",
  15: "#ffe066",
  16: "#ffcf5c",
  17: "#ffd23f",
  18: "#ffd8a8",
  19: "#1fa045",
  20: "#ffe066",
  21: "#ffd700",
  22: "#f44336",
  23: "#ffd23f",
  24: "#ffe066",
};

function amountStyleFor(dayNumber) {
  return { color: dayAmountColors[dayNumber] || "#ffe066" };
}

// Every tile draws its own top and left border. 
// A right or bottom border is only needed on the part of that side that no other tile touches 
// (the outer edge of the calendar, or next to an empty cell), so shared edges are drawn
// once. 
// Returns, per day, the open part of each side as { start, length } in px from the tile's top (right side) or left (bottom side), or null.
function openPart(from, to, covered) {
  let cursor = from;
  let longest = null;
  const keep = (a, b) => {
    if (b - a > 2 && (!longest || b - a > longest[1] - longest[0])) {
      longest = [a, b];
    }
  };
  covered
    .sort((x, y) => x[0] - y[0])
    .forEach(([a, b]) => {
      keep(cursor, a);
      cursor = Math.max(cursor, b);
    });
  keep(cursor, to);
  return longest
    ? { start: Math.round(longest[0] - from), length: Math.round(longest[1] - longest[0]) }
    : null;
}

// Bright tiles (the selected day and today) draw all four sides themselves at
// full brightness. Their neighbours leave out the part of their line that
// touches a bright tile, so that line is only drawn once, by the bright tile.
function findOpenEdges(tiles) {
  const items = tiles
    .map((el, i) => el && {
      day: i + 1,
      r: el.getBoundingClientRect(),
      bright:
        el.classList.contains("selected") || el.classList.contains("day--today"),
    })
    .filter(Boolean);
  const near = (a, b) => Math.abs(a - b) < 2;
  // Parts of one side of r that touch the given neighbours
  const touching = (list, side, r) =>
    list
      .filter((o) =>
        side === "left" ? near(o.r.right, r.left)
        : side === "right" ? near(o.r.left, r.right)
        : side === "top" ? near(o.r.bottom, r.top)
        : near(o.r.top, r.bottom)
      )
      .map((o) =>
        side === "left" || side === "right"
          ? [Math.max(o.r.top, r.top), Math.min(o.r.bottom, r.bottom)]
          : [Math.max(o.r.left, r.left), Math.min(o.r.right, r.right)]
      )
      .filter(([a, b]) => b - a > 2);

  const edges = {};
  items.forEach(({ day, r, bright }) => {
    const others = items.filter((o) => o.day !== day);
    const brightOthers = others.filter((o) => o.bright);
    edges[day] = {
      // Top and left: always drawn, except where a bright tile draws it
      top: openPart(r.left, r.right, bright ? [] : touching(brightOthers, "top", r)),
      left: openPart(r.top, r.bottom, bright ? [] : touching(brightOthers, "left", r)),
      // Right and bottom: only where no neighbour draws it. A bright tile
      // draws these too, unless the neighbour is also bright.
      right: openPart(r.top, r.bottom, touching(bright ? brightOthers : others, "right", r)),
      bottom: openPart(r.left, r.right, touching(bright ? brightOthers : others, "bottom", r)),
    };
  });
  return edges;
}

// CSS variables telling .day::before which part of each side to draw
function edgeStyle(edge) {
  if (!edge) return {};
  const style = {};
  ["top", "left", "right", "bottom"].forEach((side) => {
    if (edge[side]) {
      style[`--edge-${side}-start`] = `${edge[side].start}px`;
      style[`--edge-${side}-length`] = `${edge[side].length}px`;
    }
  });
  return style;
}

export default function Calendar({
  selectedDay,
  onSelectDay,
  challenges = [],
}) {
  const dayRefs = useRef([]);
  const [openEdges, setOpenEdges] = useState({});

  // Re-check which tiles need a right or bottom border whenever the layout
  // can change: on load, when a day is selected (it grows) and on resize.
  useLayoutEffect(() => {
    const update = () => {
      const next = findOpenEdges(dayRefs.current);
      setOpenEdges((prev) =>
        JSON.stringify(prev) === JSON.stringify(next) ? prev : next
      );
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [selectedDay]);

  useEffect(() => {
    if (selectedDay && dayRefs.current[selectedDay - 1]) {
      dayRefs.current[selectedDay - 1].scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "center",
      });
    }
  }, [selectedDay]);

  const today = new Date();
  const isDecember = today.getMonth() === 11;
  const currentDay = PREVIEW_DAY ?? (isDecember ? today.getDate() : 0);

  return (
    <div className="calendar">
      {Array.from({ length: 24 }, (_, i) => {
        const dayNumber = i + 1;
        const sizeClass = daySizeClasses[dayNumber] || "";
        const isSelected = selectedDay === dayNumber;
        const challenge = challenges[i];
        const bgImage = dayBackgrounds[dayNumber];
        const isFuture = !UNLOCK_ALL_DAYS && dayNumber > currentDay;
        // Colors follow the date, even when UNLOCK_ALL_DAYS opens every day:
        // upcoming days have no color, today is bright, past days are soft.
        const isUpcoming = dayNumber > currentDay;
        const isToday = dayNumber === currentDay;

        return (
          <div
            ref={(el) => (dayRefs.current[i] = el)}
            className={`day${sizeClass ? " " + sizeClass : ""}${
              isSelected ? " selected" : ""
            }${isToday ? " day--today" : ""}${
              isFuture ? " day--disabled" : ""
            }${
              openEdges[dayNumber] && !openEdges[dayNumber].top
                ? " day--no-top"
                : ""
            }${
              openEdges[dayNumber] && !openEdges[dayNumber].left
                ? " day--no-left"
                : ""
            }${
              openEdges[dayNumber]?.right ? " day--edge-right" : ""
            }${openEdges[dayNumber]?.bottom ? " day--edge-bottom" : ""}`}
            key={dayNumber}
            onClick={() => {
              if (!isFuture && onSelectDay) onSelectDay(dayNumber);
            }}
            style={{
              // Painted by .day::before in App.css, so the square can fade
              // without fading the day number.
              "--tile-bg":
                isSelected || isToday
                  ? dayColorsVibrant[dayNumber]
                  : isUpcoming
                    ? "transparent"
                    : dayColors[dayNumber],
              // Which part of each side needs a border
              ...edgeStyle(openEdges[dayNumber]),
              cursor: isFuture ? "not-allowed" : "pointer",
              pointerEvents: isFuture ? "none" : "auto",
            }}
          >
            {bgImage && (!isUpcoming || isSelected) && (
              <div
                className="day-image"
                style={{
                  backgroundImage: `url(${bgImage})`,
                  backgroundSize: "50%",
                  backgroundPosition:
                    dayBackgroundPositions[dayNumber] || "left top",
                  backgroundRepeat: "no-repeat",
                  "--image-opacity": isSelected ? 0.3 : 0.5,
                  position: "absolute",
                  inset: 2, // stay inside the 2px dashed border
                  pointerEvents: "none",
                }}
              />
            )}
            {isSelected && challenge && (
              <div className="challenge-text">
                <span className="challenge-text_container">
                  <span
                    className="challenge-amount"
                    style={amountStyleFor(dayNumber)}
                  >
                    {challenge.amount}
                  </span>{" "}
                  {challenge.label}
                </span>
              </div>
            )}
            <div className="calendar-date">{dayNumber}</div>
          </div>
        );
      })}
    </div>
  );
}

import React, { useState, useEffect } from "react";
import "./App.css";
import { db } from "./firebase";
import {
  ref,
  push,
  onValue,
  query,
  orderByChild,
  equalTo,
} from "firebase/database";
import Calendar from "./Calendar";
import TeamInputResults from "./TeamInputResults";
import { UNLOCK_ALL_DAYS, ENTRIES_PATH } from "./config";

const superKloss = `${process.env.PUBLIC_URL}/images/Superkloss.svg`;

function App() {
  const [entries, setEntries] = useState([]);
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const today = new Date();
  const isDecember = today.getMonth() === 11;
  const initialDay = isDecember ? today.getDate() : UNLOCK_ALL_DAYS ? 1 : 0;
  const [selectedDay, setSelectedDay] = useState(initialDay);

  useEffect(() => {
    if (!selectedDay) return;

    const entriesRef = ref(db, ENTRIES_PATH);
    const dayQuery = query(
      entriesRef,
      orderByChild("day"),
      equalTo(selectedDay)
    );

    const unsubscribe = onValue(dayQuery, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const loaded = Object.values(data).map((entry) => ({
          ...entry,
          number: Number(entry.number),
        }));
        setEntries(loaded);
      } else {
        setEntries([]);
      }
    });

    return () => unsubscribe();
  }, [selectedDay]);

  // useEffect(() => {
  //   const entriesRef = ref(db, "entries");
  //   const unsubscribe = onValue(entriesRef, (snapshot) => {
  //     const data = snapshot.val();
  //     if (data) {
  //       const loaded = Object.values(data).map((entry) => ({
  //         ...entry,
  //         number: Number(entry.number),
  //       }));
  //       setEntries(loaded);
  //     } else {
  //       setEntries([]);
  //     }
  //   });
  //   return () => unsubscribe();
  // }, []);

  // const challenges (from 2025) = [
  //   { label: "minutes of Plank", amount: 101 }, // done 154
  //   { label: "minutes of Running ", amount: 342 }, //done 460
  //   { label: "Push-Ups", amount: 1503 }, //done 1947
  //   { label: "minutes of Yoga / Stretching", amount: 444 }, //failed 302
  //   { label: "Squats", amount: 2525 }, //done 2619
  //   {
  //     label: "minutes of Cardio",
  //     amount: 946, //failed 783
  //   },
  //   { label: "minutes of Stretching", amount: 357 },
  //   { label: "Lunges", amount: 2008 }, //monday 8.12
  //   { label: "Burpies", amount: 409 }, //tuesday 9.12
  //   { label: "Crunches", amount: 910 }, //wednesday 10.12
  //   { label: "minutes of Yoga / Stretching", amount: 411 }, //thursday 11.12
  //   { label: "minutes of Wall Sits", amount: 112 }, //friday 12.12
  //   { label: "minutes of Throwing Frisbee", amount: 413 }, //saturday 13.12
  //   { label: "minutes of Plank", amount: 155 }, //sunday 14.12
  //   { label: "minutes of Stretching / Mobility", amount: 357 }, //monday 15.12
  //   { label: "climbed up stairs", amount: 1316 }, //tuesday 16.12
  //   { label: "Push-ups", amount: 2000 }, //wednesday 17.12
  //   // Write something like "Enjoy the party" instead of the Kloß
  //   { label: "anstoßen mit Getränk", amount: 1 }, //thursday 18.12
  //   { label: "minutes of Stretching / Yoga", amount: 249 }, //friday 19.12
  //   { label: "minutes of Cardio", amount: 820 }, //saturday 20.12
  //   // Add the christmass tree instead of the Kloß
  //   { label: "Push-ups", amount: 2025 }, // sunday 21.12
  //   { label: "minutes of Cardio", amount: 1000 }, // monday 22.12
  //   { label: "minutes of Plank", amount: 202 }, //tuesday 23.12
  //   { label: "Squats", amount: 2025 }, //wednesday 24.12
  // ];

  const challenges = [
    { label: "minutes of Plank", amount: 111 }, // tuesday 1.12
    { label: "minutes of Cardio", amount: 400 }, // wednesday 2.12
    { label: "Push-ups", amount: 1555 }, // thursday 3.12
    { label: "minutes of Yoga / Stretching", amount: 300 }, // friday 4.12
    { label: "rounds of Games with Friends", amount: 35 }, // saturday 5.12
    { label: "Calls to Family", amount: 25 }, // sunday 6.12
    { label: "minutes of Cardio", amount: 700 }, // monday 7.12
    { label: "Squats", amount: 2500 }, // tuesday 8.12
    { label: "Crunches", amount: 777 }, // wednesday 9.12
    { label: "minutes of Yoga / Stretching", amount: 200 }, // thursday 10.12
    { label: "minutes of Cleaning the Apartment", amount: 200 }, // friday 11.12
    { label: "trays of baked Christmas Cookies", amount: 24 }, // saturday 12.12
    { label: "Push-ups", amount: 1666 }, // sunday 13.12
    { label: "minutes of Cardio", amount: 400 }, // monday 14.12
    { label: "minutes of Wall Sits", amount: 100 }, // tuesday 15.12
    { label: "Hugs or Clinking Glasses", amount: 42 }, // wednesday 16.12
    { label: "Crunches", amount: 900 }, // thursday 17.12
    { label: "minutes of Yoga / Stretching", amount: 150 }, // friday 18.12
    { label: "pages of Reading Books", amount: 500 }, // saturday 19.12
    { label: "nice Messages to Friends", amount: 100 }, // sunday 20.12
    { label: "Push-ups", amount: 2000 }, // monday 21.12
    { label: "Squats", amount: 2000 }, // tuesday 22.12
    { label: "minutes of Yoga / Stretching", amount: 200 }, // wednesday 23.12
    { label: "minutes of Plank", amount: 500 }, // thursday 24.12
  ];

  return (
    <div className="advent-root">
      <div className="header">
        <h1>Paradisco Advent Calendar</h1>
        <p>Magical place where you can find a new challenge every day!</p>
      </div>
      <div className="side-by-side">
        <Calendar
          selectedDay={selectedDay}
          onSelectDay={setSelectedDay}
          challenges={challenges}
        />
        {isDecember || UNLOCK_ALL_DAYS ? (
          <TeamInputResults
            name={name}
            setName={setName}
            number={number}
            setNumber={setNumber}
            entries={entries.filter((e) => e.day === selectedDay)}
            target={challenges[selectedDay - 1]?.amount}
            onEntrySubmit={({ name, number }) => {
              const entry = {
                name,
                number,
                day: selectedDay,
                task: challenges[selectedDay - 1]?.label ?? null,
              };
              push(ref(db, ENTRIES_PATH), entry);
            }}
            selectedDay={selectedDay}
          />
        ) : (
          <div className="calendar-description">
            <img
              src={superKloss}
              alt="Kloss"
              className="calendar-description-img"
            />
            <p>
              <span className="calendar-description-highlight">
                Warm up, team!
              </span>
              <br />
              Something's hiding behind each door.
              <br />
              Ready to see what we can do together?
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

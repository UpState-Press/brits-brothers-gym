BRITS BROTHERS  /  MEMBER WORKOUT PLANNER

For an upgrade, close your previous planner server and Excel. Copy the supplied files into your existing planner folder beside Members.sqlite. The database stays there. Training.xlsx is generated on startup.

For a new installation, extract the ZIP into a private writable folder. Install Node.js 24 or newer if needed. On Windows double-click Start.cmd. On Mac run node server.cjs in the extracted folder. Keep the server window open. Windows opens the browser automatically. You can also use the address printed in the window. The planner starts at port 8787 and tries the next available port when necessary.

Create a profile with a unique full name and a 6–12 digit PIN. Sign out between people. Staff with computer access can see all records. This version runs on one computer. Remote phone access requires a hosted server with HTTPS.

Training.xlsx refreshes automatically. Close and reopen Excel to see changes. If Excel locks the file, the server retries every 10 seconds. Treat the workbook as a report. Save analysis in a separate copy. Members and Logins track registrations and successful visits. Workouts and Sets distinguish drafts from saved sessions. Filter Status to Saved for completed totals. Editing a saved workout replaces that date, level and split. Blank starting weights mean the member chooses a load. Log times are UTC.

Members.sqlite stores profiles, PIN hashes, drafts and workout history. Keep this folder private. Stop the server before backing up the folder. Always restart from the same folder. The blank workbook supplied separately is a preview. Use Training.xlsx beside Start.cmd for live data.

Earlier standalone browser logs have no verified member identity. Use Enter last week to seed a new profile with previous results.

Use + Exercise to add a preferred movement to the selected day and level. Enter 0 lb for unweighted time or distance work. Remove exercise updates that session and future plans. Saved history and previously created drafts keep their own exercise lists.

Strength goals track the best saved set with the matching exercise name and at least the chosen reps across all levels. Use distinct names for equipment variations. Use in workout adds a lift to the selected day. For an existing lift the plan uses its programmed rep range and increment. The projection assumes weekly sessions, one successful increase per four weeks and no missed targets. The last increase can take you above a target between equipment increments. Your actual log and readiness determine the next workout.

Save estimate stores an estimated max in the Maxes tab. The Goals tab refreshes as workouts are saved. Closing Excel allows pending updates to finish.
Week 2 on Build and Perform uses the same weight and one more rep per set up to your rep limit at 2 RIR. Adjust the prefilled fields and check Done for each set, or confirm all sets together if the readiness statement applies. Week 4 matches actual Week 2 reps.

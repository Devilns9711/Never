# Never – 365 Number Tracker (Updated Blueprint)

## 1. Header / Navigation Bar
- Website ke top par ek single header hoga.
- Left side: Website ka naam "Never".
- Right side: Multiplier (×) control aur Reset button.
- Dono controls 4-digit PIN protected honge.
- Teeno elements ek hi horizontal navigation bar mein honge.

## 2. Main Number Grid
- Header ke bilkul neeche main number grid hogi.
- Ismein 1 se 365 tak ke numbers separate small square blocks mein honge.
- Grid screen ki available height aur width ke according adjust hogi.
- Numbers grid ke andar hi scroll honge.
- Poora webpage scrollable nahi hoga.
- Header fixed rahega aur grid apne allocated area mein independently scroll karegi.

## 3. Multiplier Functionality
Multiplier header se control hoga.

- ×1: 1, 2, 3, 4, 5...
- ×2: 1, 1, 2, 2, 3, 3...
- ×3: 1, 1, 1, 2, 2, 2...

Har number ki selected quantity mein copies hongi.

## 4. Swipe to Complete
- Kisi bhi number ko horizontally swipe karke complete kiya ja sakega.
- Left aur right dono directions supported hongi.
- Swipe distance approximately 50–60px hogi.
- Sirf touch ya click se number complete nahi hona chahiye.
- Completed number pending grid se remove ho jayega.

## 5. Completed Grid
- Main number grid ke neeche Completed grid hogi.
- Iske liye screen par separate allocated space hogi.
- Completed numbers isi grid ke andar independently scroll honge.
- Completed blocks dobara pending nahi honge, jab tak PIN-protected Reset execute na ho.

## 6. Screen Layout
- Header sabse upar hoga.
- Main Number Grid header ke neeche hogi.
- Completed Grid main grid ke neeche hogi.
- Teeno sections screen ki available height mein fit hone chahiye.
- Overall layout screen height (100vh) ke andar rahega.
- Sirf dono grids ke andar scrolling allowed hogi.
- Poora webpage vertically ya horizontally scrollable nahi hona chahiye.

## 7. Responsive Requirements
- Desktop: Header top par aur dono grids screen ke allocated space mein.
- Mobile: Compact header aur vertically arranged grids.
- Header aur dono grids screen ki available height ke according adjust hon.
- Grid blocks available width ke according automatically adjust hon.
- Small screens par bhi complete layout visible rehna chahiye.

## 8. PIN Protection
- First-time use par 4-digit PIN set karne ka option.
- Multiplier change karne ke liye PIN required.
- Reset karne ke liye PIN required.
- Incorrect PIN par operation execute nahi hona chahiye.

## 9. Reset Functionality
Correct PIN enter karne ke baad:
- Saare completed blocks dobara pending ho jayenge.
- Completed grid empty ho jayegi.
- Selected multiplier unchanged rahega.

## 10. Data Storage
Storage: Browser LocalStorage.

Locally save hone wala data:
- 4-digit PIN.
- Selected multiplier.
- All numbers and duplicate entries.
- Completed blocks.
- Current progress.

Page refresh ya browser reopen karne par previous progress restore honi chahiye.

## 11. Technology
- React
- LocalStorage – Local data persistence

## Design Priority
Minimal, clean, compact grid-based interface. No unnecessary UI elements, no extra headings or dashboard sections, no backend, no registration and no additional features beyond the requirements above.

**Most Important Requirement:** Entire website must fit within the device screen. Header and both grids must remain within the available screen height. Only the individual grid contents should scroll independently.
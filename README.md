# TheATeam Kanban Board

A modern, high-performance Kanban board application built with Next.js, explicitly designed to emulate the premium, dark-mode glassmorphism aesthetics of platforms like Jira, Linear, and Notion.

![The ATeam Kanban Logo](/kanban_board.jpg) <!-- This is a placeholder for actual screenshots in your repo -->

## Features

- **Drag-and-Drop Interface**: Seamlessly move tasks between columns (To Do, In Progress, Review, Completed) using `@dnd-kit`.
- **Full CRUD Operations**: Create, Read, Update, and Delete Tasks, Projects, and Team Members.
- **Multiple Assignees**: Assign tasks to multiple team members at once with stacked avatars on the robust Kanban cards.
- **Optimistic UI Updates**: Powered by **TanStack React Query v5**, UI changes instantly reflect on screen while seamlessly syncing data to the backend in the background.
- **Analytics Dashboard**: Real-time insights mapping out your team's velocity, completion rates, and individual workloads.
- **Advanced Global Filtering**: Filter tasks anywhere across the dashboard by Person, Project, Status, Priority, or Due Date. 
- **Time-Aware Ordering**: Tasks automatically sort themselves chronologically by their **Due Date** so your most pressing deadlines always stay at the top.
- **Avatar Uploads**: Let your team members upload direct avatar images (saved dynamically to the Next.js `public/avatars` build folder).

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + ShadCN UI + Framer Motion (for crisp micro-animations)
- **Data Fetching:** TanStack React Query v5 + Axios 
- **Database:** Google Sheets (`xlsx` library interface masking an Excel-based spreadsheet layer for ultimate portability)
- **Drag & Drop:** `@dnd-kit`
- **Icons:** Lucide React
- **Date Utilities:** `date-fns`

## Requirements & Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed along with `npm`, `yarn`, or `pnpm`.

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone [your-repo-link]
   cd kanban
   ```

2. **Install all dependencies:**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Initialize the Local Excel Database:**
   Ensure you have a `db.xlsx` file located inside the `database` folder at the root directory level. The application will initialize missing sheets automatically, but needs the root folder to exist.

4. **Start the Development Server:**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your Browser:**
   Navigate to [http://localhost:3000](http://localhost:3000) to view the application locally.

## Development Constraints & Notes

* **Custom Dropdowns:** Native `<select>` elements have been replaced with a custom-engineered `CustomSelect` UI node powered by Framer Motion. This overrides legacy OS UI injection and consistently maintains the required dark-mode glassmorphism across all environments.
* **Database Swapping:** The backend is modularly structured behind standard Next.js API Routes (`app/api/...`). To swap Google Sheets out for PostgreSQL, MongoDB, or Prisma, simply replace the interface layer located within `lib/excelDb.ts`—your frontend will never know the difference!

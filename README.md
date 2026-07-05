# Library App - Frontend

MVP (Minimum Viable Product) untuk Library Web App yang memungkinkan user untuk login, melihat daftar buku, meminjam buku, memberikan review, dan mengecek riwayat peminjaman.

## 📋 Tech Stack

- **React 19** + **TypeScript** - Framework dengan type safety
- **Tailwind CSS** - Styling cepat dan responsif
- **shadcn/ui** - Komponen UI siap pakai (akan ditambahkan)
- **Redux Toolkit** - State management untuk auth, filter, UI
- **TanStack Query** - Fetching dan caching data
- **React Router** - Routing dan navigation
- **Framer Motion** - Animasi transisi (opsional)
- **Vite** - Build tool cepat
- **Eslint** - Code linting

## 📁 Struktur Folder

```
src/
├── assets/              # Icons dan images
├── components/          # Reusable components
│   ├── auth/           # Auth-related components
│   ├── book/           # Book-related components
│   ├── layout/         # Layout components
│   └── ui/             # UI components (buttons, modals, etc)
├── contexts/           # React contexts
├── hooks/              # Custom hooks
├── lib/                # Utilities dan library setup
├── pages/              # Page components
├── services/           # API services
│   └── api/            # API calls
├── store/              # Redux store
│   └── slices/         # Redux slices
├── types/              # TypeScript types
├── App.tsx             # Main app component
├── index.css           # Global styles
└── main.tsx            # Entry point
```

## 🚀 Halaman Minimal

| Halaman         | Fitur Utama                                     |
| --------------- | ----------------------------------------------- |
| Login/Register  | Form login & register dengan simpan token       |
| Book List       | List buku + filter kategori + search            |
| Book Detail     | Detail buku + stok + review + tombol pinjam     |
| My Loans        | Daftar pinjaman user (status BORROWED/RETURNED) |
| My Profile      | Data user + statistik pinjaman                  |
| (Opsional) Cart | Pinjam banyak buku sekaligus                    |

## 🛠 Setup & Running

### Prerequisites

- Node.js 18+
- npm atau yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint
```

## 📊 State Management

### Redux Slices

- **authSlice** - Token, user data, auth state
- **uiSlice** - Filter, search query, loading state

### React Query Hooks

- `useQuery` - Fetch books, detail, loans
- `useMutation` - Login, borrow, review

### Optimistic UI

- Stok langsung berkurang saat pinjam
- Review langsung muncul sebelum response server

## 📱 Responsive Design

- Mobile First approach
- Tailwind CSS breakpoints
- Responsive grid layouts

## ✅ Definition of Done

- [ ] Login & register berjalan
- [ ] List buku tampil + bisa filter/search
- [ ] Detail buku & review tampil
- [ ] Pinjam buku bisa → stok berkurang
- [ ] Daftar pinjaman user tampil
- [ ] Review bisa ditambah/hapus
- [ ] Semua request yang butuh token → dicek
- [ ] UI rapi, responsive, ada loading/error state
- [ ] Deployed ke Vercel

## 💡 Tips Pengembangan

1. **Kerjakan step-by-step**: auth → list → detail → loans → profile
2. **Commit per feature** untuk tracking progress
3. **Mulai dari desain sederhana**, baru polish UI
4. **Test responsiveness** di berbagai ukuran screen
5. **Use Tailwind utilities** untuk styling yang konsisten

## 📦 Deployment

Deploy ke Vercel untuk testing:

```bash
vercel
```

## 🤝 Contributing

Ikuti Git workflow:

1. Create branch: `git checkout -b feature/feature-name`
2. Commit changes: `git commit -m "feat: add feature"`
3. Push to branch: `git push origin feature/feature-name`
4. Create Pull Request

## 📝 Notes

- API base URL akan dikonfigurasi di `.env`
- Token disimpan di localStorage
- Gunakan React Query untuk caching data yang efisien
- Optimistic update untuk UX yang lebih cepat

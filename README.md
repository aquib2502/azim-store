# Azim & Co. storefront (frontend demonstration)

```
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where to edit

| What | File |
| --- | --- |
| Products, prices, descriptions, tags | `src/data/products.ts` |
| Categories | `src/data/categories.ts` |
| Shop name and phone | `src/data/store.ts` |
| Recommendation logic (swap in a real API here) | `src/lib/recommend.ts` |
| Colours and shared styles | `src/app/globals.css` |
| Product images | `public/products/` |

The cart is stored in the browser (localStorage). There is no checkout, backend or AI model.

## Confirm with the shop before launch

- Prices: only three come from the shop's material (Namaaz-e-Mukammal ₹90, Surah Yaseen ₹50, Chahal Hadees ₹120).
- Name, phone number, product names and descriptions (read from covers, stickers and flyers).
- Miswak, Chahal Hadees, Momin ka Hathyaar, Namaaz-e-Mukammal, Surah Yaseen and the attar images are cropped from flyers or composed artwork. Replace with real photographs.
- Address and opening hours are not filled in.
"# azim-store" 

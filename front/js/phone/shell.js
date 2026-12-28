/* ===== PHONE APP SHELL: app bar, tab bar, create sheet, back button, intro and the frame on a computer. It talks to the tools only through FX ===== */
(() => {
  const $ = (id) => document.getElementById(id),
    root = document.documentElement,
    E = (s) =>
      String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
    I = (d) =>
      `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
    still = () => matchMedia('(prefers-reduced-motion:reduce)').matches,
    buzz = () => {
      try {
        navigator.vibrate?.(8);
      } catch (e) {}
    };
  const P = {
    home: '<path d="M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500H15V14H9v6.500H5.500A1.500 1.500 0 0 1 4 19z"/>',
    cal: '<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4"/>',
    feed: '<path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="9" r="2.400"/><circle cx="12" cy="15" r="2.400"/><circle cx="19" cy="8" r="2.400"/>',
    more: '<rect x="4" y="4" width="6.500" height="6.500" rx="2"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="2"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="2"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="2"/>',
    add: '<path d="M12 5v14M5 12h14"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chat: '<path d="M5 5h14a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 19 16h-7l-4.500 4v-4H5a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 5 5z"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c0-4 3.500-6 7.500-6s7.500 2 7.500 6"/>',
    case: '<path d="M3 12h4l2.500-6 4 12 2.500-6h5"/>',
    vac: '<path d="M17 3l4 4M19 5l-3.500 3.500M13 5.500l5.500 5.500L10 19.500H4.500V14z"/>',
    rx: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h5"/>',
    lab: '<path d="M9 3h6M10 3v7l-5 9a1.500 1.500 0 0 0 1.300 2h11.400a1.500 1.500 0 0 0 1.300-2l-5-9V3M8 15h8"/>',
    farm: '<path d="M3 20.500V10l9-6 9 6v10.500zM8 20.500v-7h8v7M8 17h8"/>',
    up: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
    chk: '<path d="M6 3h9l4 4v14H6zM9 13.500l2.200 2.200L15.500 11"/>',
  };
  /* the FarmX Vet wordmark, drawn in the text colour around it */
  const MARK =
    '<svg class="wm7" viewBox="2 2 416 146" role="img" aria-label="FarmX Vet"><g fill="currentColor"><path d="M92.95 108.69C92.67 108.64 91.61 108.49 90.59 108.35C79.82 106.89 72.35 99.82 71.35 90.15C71.26 89.33 71.15 88.38 71.10 88.05C70.95 87.16 70.98 84.90 71.14 83.65C71.22 83.05 71.34 82.08 71.40 81.50C72.19 74.22 77.87 67.51 85.45 64.90C85.89 64.75 86.44 64.53 86.68 64.41C86.92 64.29 87.53 64.10 88.03 63.99C88.54 63.88 89.40 63.64 89.95 63.45C90.54 63.25 91.53 63.03 92.35 62.91C93.13 62.79 94.07 62.61 94.45 62.50C95.34 62.25 96.26 62.14 98.70 62.00C99.77 61.94 100.94 61.82 101.30 61.75C102.08 61.59 105.02 61.25 106.95 61.10C108.53 60.97 112.90 60.14 113.91 59.77C117.46 58.48 118.73 55.30 117.19 51.57C116.31 49.43 113.88 47.46 111.69 47.10C111.28 47.04 110.55 46.89 110.05 46.78C108.41 46.41 106.27 46.56 103.36 47.26C100.80 47.88 97.98 50.39 96.96 52.97C96.45 54.23 96.05 54.45 94.47 54.36C93.91 54.33 89.96 54.25 85.70 54.20C73.51 54.03 73.55 54.04 74.40 51.38C74.56 50.87 74.79 50.05 74.90 49.55C75.02 49.05 75.28 48.27 75.49 47.80C75.71 47.33 75.94 46.77 76.01 46.55C76.13 46.17 76.98 44.51 77.71 43.27C80.01 39.30 84.15 35.64 89.08 33.20C90.90 32.29 93.92 31.17 95.40 30.84C95.81 30.75 96.76 30.53 97.50 30.35C98.92 30.00 99.90 29.86 102.05 29.70C102.77 29.65 103.75 29.53 104.25 29.45C105.54 29.24 111.00 29.24 112.20 29.45C112.67 29.54 113.88 29.67 114.90 29.76C116.99 29.92 117.48 30.01 120.15 30.64C127.92 32.48 133.98 36.08 137.78 41.13C138.72 42.38 139.79 44.12 140.10 44.89C140.21 45.19 140.42 45.61 140.55 45.84C140.68 46.07 140.88 46.61 141.00 47.05C141.12 47.49 141.37 48.30 141.55 48.85C141.83 49.69 141.90 50.09 142.00 51.40C142.06 52.25 142.18 53.47 142.28 54.10C142.57 56.04 142.54 106.20 142.25 106.68C141.78 107.46 142.71 107.40 130.83 107.40L120.23 107.40L119.89 107.17C119.28 106.76 119.29 106.87 119.32 102.10C119.34 97.44 119.34 97.36 118.85 97.24C118.49 97.15 118.19 97.39 117.86 98.01C117.46 98.75 117.04 99.32 115.78 100.87C112.58 104.77 107.19 107.68 101.90 108.35C101.21 108.44 100.27 108.58 99.81 108.66C98.87 108.82 93.83 108.84 92.95 108.69ZM250.85 107.40C250.35 107.33 249.94 107.06 249.72 106.66C249.56 106.37 249.55 104.72 249.49 82.95C249.44 58.87 249.44 59.18 249.04 57.00C248.63 54.74 246.55 51.93 244.34 50.62C242.37 49.45 238.70 49.08 236.02 49.77C232.64 50.64 230.02 53.30 228.76 57.15C228.13 59.07 228.17 57.70 228.11 83.21C228.05 106.49 228.05 106.68 227.85 106.90C227.38 107.42 227.95 107.40 215.90 107.40C203.47 107.40 204.23 107.44 203.94 106.75C203.75 106.29 203.73 31.65 203.91 31.09C204.05 30.67 204.28 30.41 204.58 30.29C205.08 30.10 225.59 30.18 225.98 30.37C226.76 30.75 226.73 30.48 226.71 37.11C226.69 43.24 226.71 43.59 227.10 43.80C227.62 44.08 227.91 43.82 228.48 42.60C228.70 42.13 229.00 41.50 229.14 41.20C231.21 36.75 236.08 32.44 240.89 30.78C242.95 30.07 243.56 29.91 244.62 29.80C245.18 29.74 246.12 29.60 246.69 29.48C247.82 29.26 251.60 29.26 252.45 29.49C252.67 29.55 253.42 29.67 254.12 29.75C255.51 29.92 256.04 30.06 258.15 30.82C259.61 31.35 260.86 31.93 261.55 32.40C261.77 32.55 262.14 32.77 262.37 32.89C265.30 34.37 268.66 38.75 269.87 42.65C270.33 44.14 271.26 44.33 271.76 43.04C273.88 37.65 279.63 32.39 285.09 30.85C285.60 30.71 286.30 30.49 286.64 30.36C287.39 30.07 288.56 29.84 289.60 29.75C290.01 29.72 290.75 29.61 291.25 29.52C292.54 29.28 296.71 29.28 297.85 29.52C298.29 29.61 298.94 29.72 299.30 29.75C301.01 29.91 304.17 30.88 306.00 31.80C311.09 34.35 315.32 39.06 317.10 44.15C317.25 44.59 317.49 45.24 317.63 45.60C317.77 45.96 317.93 46.59 317.99 47.00C318.06 47.41 318.24 48.25 318.40 48.87C318.62 49.71 318.72 50.40 318.80 51.62C318.96 54.15 318.94 106.48 318.77 106.79C318.44 107.45 319.36 107.40 306.77 107.40C296.37 107.40 295.36 107.39 295.04 107.24C294.34 106.91 294.40 108.99 294.40 82.92C294.40 66.59 294.37 59.09 294.29 58.55C293.65 53.90 290.82 50.67 286.52 49.68C284.45 49.20 280.54 49.50 279.07 50.26C275.85 51.93 273.85 54.89 273.25 58.85C273.12 59.72 273.10 62.94 273.10 83.13C273.10 108.21 273.13 106.67 272.60 107.15C272.38 107.35 252.17 107.58 250.85 107.40ZM400.65 107.41C388.64 107.35 387.72 107.34 387.48 107.18C387.06 106.91 386.50 106.18 386.01 105.27C385.58 104.50 384.49 102.62 383.71 101.32C383.52 101.01 383.20 100.46 383.00 100.10C382.80 99.74 382.50 99.22 382.33 98.95C382.16 98.67 381.74 97.95 381.40 97.35C381.05 96.75 380.60 95.98 380.40 95.65C379.95 94.92 379.08 93.42 378.49 92.37C377.65 90.87 376.87 89.55 376.55 89.05C376.37 88.78 376.13 88.36 376.01 88.13C375.89 87.90 375.50 87.22 375.13 86.63C374.77 86.04 374.27 85.20 374.04 84.77C373.80 84.33 373.56 83.92 373.50 83.85C373.44 83.78 373.19 83.34 372.93 82.88C372.10 81.38 371.64 80.56 371.33 80.05C371.16 79.78 370.50 78.67 369.86 77.59C368.01 74.44 367.37 74.32 366.01 76.87C365.78 77.30 365.42 77.94 365.21 78.30C364.33 79.75 362.29 83.21 361.40 84.75C361.05 85.35 360.60 86.12 360.40 86.45C360.20 86.78 359.74 87.57 359.38 88.20C359.02 88.83 358.51 89.71 358.24 90.16C357.97 90.60 357.59 91.25 357.40 91.59C357.21 91.93 356.80 92.61 356.50 93.10C355.64 94.50 355.26 95.14 354.36 96.70C353.91 97.50 353.23 98.63 352.87 99.23C352.50 99.82 352.12 100.47 352.02 100.68C351.92 100.88 351.51 101.61 351.10 102.30C350.70 102.99 350.26 103.75 350.12 104.00C349.63 104.88 348.57 106.55 348.36 106.78C347.77 107.45 348.83 107.40 334.27 107.40L321.13 107.40L320.85 107.18C320.39 106.82 320.52 106.40 321.65 104.60C322.81 102.78 324.02 100.83 324.61 99.85C324.84 99.47 325.25 98.80 325.51 98.38C327.06 95.91 327.42 95.34 329.00 92.75C329.54 91.87 330.13 90.92 330.31 90.65C330.48 90.38 330.83 89.80 331.07 89.37C331.31 88.94 331.79 88.15 332.14 87.62C332.49 87.09 332.91 86.42 333.07 86.15C333.24 85.88 333.60 85.29 333.87 84.85C334.15 84.41 334.74 83.44 335.20 82.70C335.65 81.96 336.24 81.01 336.50 80.60C337.58 78.90 339.78 75.33 339.95 75.00C340.05 74.81 340.32 74.36 340.55 74.00C341.33 72.80 342.17 71.46 342.77 70.45C343.43 69.36 343.96 68.50 345.15 66.60C346.35 64.68 346.89 63.80 347.24 63.20C347.66 62.49 349.72 59.20 350.44 58.09C351.65 56.23 351.62 55.98 350.05 53.45C349.68 52.85 349.23 52.10 349.05 51.80C348.46 50.80 348.02 50.06 347.63 49.45C347.42 49.13 347.09 48.56 346.89 48.20C346.70 47.84 346.38 47.30 346.20 47.00C346.01 46.70 345.47 45.82 344.99 45.05C344.52 44.28 344.03 43.45 343.90 43.20C343.78 42.95 343.59 42.63 343.49 42.48C343.38 42.34 343.15 41.96 342.96 41.63C342.78 41.31 342.19 40.33 341.64 39.45C340.07 36.89 339.29 35.60 338.90 34.90C338.70 34.54 337.82 33.08 336.95 31.65C336.09 30.22 335.22 28.79 335.04 28.47C334.85 28.14 334.62 27.76 334.51 27.62C334.41 27.47 334.21 27.12 334.07 26.85C333.94 26.57 333.46 25.80 333.01 25.12C332.57 24.45 332.07 23.64 331.90 23.32C331.74 23.01 331.33 22.32 331.01 21.80C330.68 21.28 329.99 20.13 329.47 19.25C328.52 17.63 328.05 16.86 327.49 15.95C327.32 15.68 326.81 14.82 326.34 14.05C325.88 13.28 325.11 12.00 324.64 11.20C324.16 10.40 323.62 9.53 323.45 9.25C321.67 6.45 321.27 5.62 321.49 5.21C321.79 4.66 321.12 4.69 335.03 4.70L347.84 4.70L348.30 4.93C348.81 5.18 349.21 5.67 349.96 6.97C350.24 7.45 350.71 8.25 351.00 8.75C351.29 9.25 351.74 10.03 352.00 10.50C352.25 10.97 352.60 11.57 352.77 11.85C353.37 12.85 353.78 13.56 354.00 13.99C354.12 14.24 354.37 14.67 354.55 14.94C354.73 15.22 355.13 15.92 355.45 16.50C355.77 17.08 356.21 17.84 356.42 18.20C357.43 19.88 357.94 20.75 358.85 22.40C359.13 22.92 359.52 23.60 359.71 23.91C360.36 24.99 362.64 28.95 363.85 31.10C364.08 31.51 364.42 32.11 364.61 32.43C364.80 32.75 365.22 33.47 365.54 34.03C367.53 37.48 367.83 37.56 369.34 35.07C369.70 34.47 370.00 33.96 370.00 33.94C370.00 33.86 370.89 32.30 371.40 31.50C371.95 30.62 372.77 29.20 373.66 27.60C374.01 26.97 374.45 26.18 374.65 25.85C375.40 24.62 375.74 24.03 376.15 23.30C377.19 21.45 377.68 20.61 378.29 19.65C378.43 19.43 378.75 18.87 379.01 18.40C379.99 16.59 380.41 15.87 381.47 14.10C381.69 13.74 382.10 13.02 382.40 12.50C383.13 11.19 383.89 9.87 384.98 8.02C385.50 7.16 386.02 6.24 386.16 5.99C386.44 5.43 386.97 4.97 387.50 4.81C387.99 4.67 413.05 4.65 413.44 4.79C414.19 5.08 414.17 5.68 413.35 7.00C412.29 8.71 412.07 9.07 411.71 9.62C411.53 9.91 411.21 10.44 411.00 10.80C410.53 11.62 409.28 13.70 408.10 15.65C407.00 17.47 404.49 21.64 404.05 22.40C403.87 22.70 403.58 23.18 403.39 23.47C403.20 23.75 402.86 24.31 402.62 24.72C402.14 25.54 400.88 27.64 399.97 29.15C399.64 29.70 399.20 30.44 399.00 30.80C398.80 31.16 398.32 31.95 397.95 32.55C397.15 33.84 396.50 34.93 396.05 35.70C395.87 36.00 395.42 36.74 395.05 37.35C394.44 38.34 394.18 38.79 393.05 40.70C392.87 41.00 392.42 41.74 392.05 42.35C391.67 42.95 391.20 43.74 391.00 44.10C390.61 44.79 390.19 45.48 389.45 46.70C389.20 47.11 388.84 47.70 388.66 48.00C388.48 48.30 387.89 49.27 387.35 50.15C386.81 51.03 386.20 52.04 386.00 52.40C385.80 52.76 385.29 53.61 384.87 54.30C383.79 56.08 383.79 56.18 385.04 58.16C385.56 58.98 386.20 59.99 386.46 60.40C386.72 60.81 387.09 61.40 387.28 61.70C387.48 62.00 388.05 62.92 388.55 63.75C389.82 65.82 391.06 67.81 392.06 69.35C392.41 69.90 392.82 70.56 392.95 70.83C393.09 71.09 393.39 71.59 393.63 71.95C393.86 72.30 394.23 72.87 394.44 73.22C395.23 74.49 396.04 75.77 396.45 76.40C396.68 76.76 397.25 77.67 397.71 78.43C398.17 79.20 398.78 80.19 399.07 80.63C399.35 81.08 399.79 81.79 400.04 82.20C400.49 82.93 401.22 84.10 402.50 86.15C402.85 86.70 403.36 87.51 403.63 87.95C403.91 88.39 404.32 89.04 404.55 89.40C404.78 89.76 405.16 90.36 405.39 90.75C406.03 91.81 408.27 95.40 409.10 96.70C409.50 97.33 409.97 98.10 410.15 98.40C410.32 98.70 410.70 99.33 411.00 99.80C411.65 100.84 412.23 101.77 413.24 103.40C413.67 104.09 414.24 104.97 414.50 105.35C415.19 106.38 415.27 106.92 414.75 107.26C414.43 107.47 414.77 107.47 400.65 107.41ZM5.28 107.24C5.13 107.16 4.93 106.96 4.85 106.80C4.60 106.31 4.62 5.80 4.88 5.36C5.29 4.64 1.91 4.70 39.52 4.70C59.98 4.70 73.38 4.73 73.52 4.79C73.95 4.95 74.28 5.45 74.35 6.02C74.49 7.24 74.36 23.73 74.20 24.04C73.82 24.77 76.07 24.71 52.05 24.71C28.23 24.71 29.85 24.66 29.36 25.33C29.15 25.61 29.15 25.64 29.12 37.46C29.09 50.97 29.03 49.96 29.92 50.39L30.36 50.60L49.84 50.60L69.32 50.60L69.66 50.94C69.91 51.19 70.00 51.37 70.00 51.61C70.06 61.65 69.99 69.55 69.85 69.76C69.43 70.40 71.19 70.34 49.60 70.40C31.56 70.45 30.03 70.46 29.74 70.62C29.11 70.97 29.15 69.65 29.10 89.08L29.05 106.82L28.72 107.11L28.40 107.40L16.97 107.40C7.06 107.39 5.51 107.37 5.28 107.24ZM147.46 107.19C147.32 107.08 147.15 106.90 147.10 106.80C146.97 106.55 146.96 31.32 147.09 30.98C147.19 30.72 147.56 30.36 147.82 30.27C148.33 30.09 169.59 30.18 169.90 30.37C170.64 30.80 170.63 30.70 170.59 37.36L170.55 43.32L170.79 43.51C171.25 43.88 171.69 43.59 171.94 42.73C172.93 39.43 174.63 36.46 176.74 34.34C178.50 32.58 180.92 31.10 183.50 30.19C185.51 29.48 189.60 29.11 191.71 29.44C192.28 29.53 193.24 29.67 193.83 29.75C194.99 29.90 195.39 30.07 195.74 30.53C195.99 30.87 196.13 49.94 195.88 50.54C195.68 51.02 195.25 51.13 194.27 50.96C193.82 50.88 192.93 50.76 192.30 50.70C191.67 50.64 190.75 50.53 190.25 50.45C187.76 50.05 183.72 50.31 181.42 51.02C176.07 52.67 172.13 57.51 171.44 63.29C171.33 64.24 171.31 68.23 171.30 85.34C171.30 108.92 171.37 106.85 170.56 107.24C169.96 107.53 147.83 107.48 147.46 107.19ZM106.05 92.60C111.17 91.93 115.78 88.52 117.24 84.31C117.90 82.43 117.94 81.99 117.95 77.78C117.95 72.94 117.96 72.96 115.92 73.60C115.33 73.78 114.42 74.03 113.90 74.15C113.38 74.28 112.52 74.49 112.00 74.64C111.48 74.78 110.26 75.01 109.30 75.14C108.34 75.28 107.17 75.48 106.70 75.59C106.23 75.70 105.27 75.86 104.55 75.95C102.99 76.15 102.57 76.23 101.98 76.49C101.73 76.60 101.17 76.78 100.74 76.90C98.06 77.64 95.63 79.81 94.68 82.30L94.25 83.45L94.25 84.95L94.26 86.45L94.72 87.58C96.29 91.38 100.64 93.31 106.05 92.60Z"/><g transform="translate(354.23 144.6)"><path transform="translate(0.00 0) scale(0.01040 -0.01040)" d="M570.8 0.0 48.8 1490.0H388.1L626.4 771.2Q669.1 634.8 713.1 471.3Q757.1 307.9 805.7 114.3H740.1Q787.6 310.2 829.7 472.5Q871.9 634.8 913.0 771.2L1143.3 1490.0H1480.3L969.7 0.0Z"/><path transform="translate(24.51 0) scale(0.01040 -0.01040)" d="M134.6 0.0V1490.0H1132.3V1236.7H440.2V877.0H1079.5V628.0H440.2V253.3H1134.3V0.0Z"/><path transform="translate(46.05 0) scale(0.01040 -0.01040)" d="M75.3 1236.7V1490.0H1292.0V1236.7H836.9V0.0H531.4V1236.7Z"/></g></g></svg>';
  /* ---------- names and places ---------- */
  const N = {
      'feed:home': 'Home',
      'feed:farms': 'Farms',
      'feed:check': 'Formula check',
      'feed:need': 'Nutrient needs',
      'feed:ing': 'Ingredients',
      'feed:premix': 'Premix',
      'feed:form': 'Optimise',
      'feed:plan': 'Feed plan',
      'feed:buy': 'Buying',
      'feed:nir': 'NIR',
      'feed:bio': 'Digestibility',
      'feed:mill': 'Mill',
      'feed:flock': 'Flocks',
      'feed:profit': 'Profit',
      'feed:safe': 'Safety',
      'feed:res': 'Research',
      'feed:copi': 'Copilot',
      'feed:set': 'Settings',
      'vet:cal': 'Appointments',
      'vet:cases': 'Case reports',
      'vet:cr': 'Case report',
      'vet:vac': 'Vaccination',
      'vet:vx': 'Vaccine schedule',
      'vet:vimp': 'Farmer’s vaccine list',
      'vet:rxs': 'Prescriptions',
      'vet:rx': 'Prescription',
      'vet:labs': 'Lab reports',
      'vet:lr': 'Lab report',
      'vet:chat': 'Farmer chats',
      'vet:gal': 'Gallery',
      'vet:me': 'My details',
      'vet:pick': 'Products',
      'vet:call': 'Video visit',
      'vet:bk': 'Book a visit',
    },
    ROOT = ['feed:home', 'vet:cal', 'feed:form'],
    FEED = ['check', 'need', 'ing', 'premix', 'form', 'plan'];
  let T = ['feed', 'home'],
    stack = [],
    back = 0,
    key = '';
  const where = () => {
      const [t, a] = T;
      if (t !== 'vet') return { k: t + ':' + a };
      const u = FX.tools.vet.snap().U,
        v = u.v || a;
      return {
        k: 'vet:' + v,
        id: ['rx', 'cr', 'vx'].includes(v)
          ? u.id
          : v === 'lr'
            ? u.lr
            : v === 'gal'
              ? (u.gf || '') + '/' + (u.gk || '')
              : '',
      };
    },
    full = (w) => w.k + (w.id ? '|' + w.id : '');
  const goTo = (w) => {
    const [t, v] = w.k.split(':');
    if (t === 'vet' && ['rx', 'cr', 'vx'].includes(v) && w.id) return FX.act('vet', 'open:' + w.id);
    if (v === 'lr' && t === 'vet') return FX.act('vet', 'lropen:' + w.id);
    FX.nav(w.k);
    if (v === 'gal' && t === 'vet' && w.id && w.id !== '/') {
      const [f, k] = w.id.split('/');
      if (f) FX.act('vet', 'gf:' + f);
      if (k) FX.act('vet', 'gk:' + k);
    }
  };
  function goBack() {
    if (document.querySelector('dialog[open]')) {
      [...document.querySelectorAll('dialog[open]')].at(-1).querySelector('#dX,#allX,[data-pk=x],.x7')?.click();
      return true;
    }
    if (stack.length < 2) return false;
    stack.pop();
    back = 1;
    buzz();
    goTo(stack.at(-1));
    return true;
  }
  /* ---------- frame parts ---------- */
  const bar = document.createElement('header');
  bar.className = 'abr';
  const tab = document.createElement('nav');
  tab.className = 'tbr';
  tab.setAttribute('aria-label', 'Main screens');
  const ph = $('phone'),
    sb = document.createElement('div');
  sb.className = 'sbr';
  sb.setAttribute('aria-hidden', 'true');
  sb.innerHTML =
    '<b></b><span><svg width="19" height="13" viewBox="0 0 19 13" fill="currentColor"><rect y="8" width="3.500" height="5" rx="1"/><rect x="5" y="5.500" width="3.500" height="7.500" rx="1"/><rect x="10" y="3" width="3.500" height="10" rx="1"/><rect x="15" width="3.500" height="13" rx="1"/></svg><svg width="27" height="13" viewBox="0 0 27 13"><rect x=".6" y=".6" width="22.800" height="11.800" rx="3.600" fill="none" stroke="currentColor" opacity=".5"/><rect x="2.200" y="2.200" width="17" height="8.600" rx="2.200" fill="currentColor"/><path d="M25 4.500v4c1-.3 1.500-1 1.500-2s-.5-1.700-1.500-2z" fill="currentColor"/></svg></span>';
  ph.prepend(sb, bar);
  $('main').after(tab);
  const clock = () => {
    sb.firstChild.textContent = new Date().toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: false,
    });
  };
  clock();
  setInterval(clock, 2e4);
  function chrome() {
    const w = where(),
      f = full(w),
      root0 = (ROOT.includes(w.k) && stack.length < 2) || w.k === 'feed:home',
      L = FX.live(),
      n = (...c) => L.filter((x) => x.s !== 'na' && (!c.length || c.includes(x.c))).length,
      b = (k) => (k ? `<em>${k > 99 ? '99+' : k}</em>` : '');
    if (f !== key) {
      const m = $('main');
      if (back) back = 0;
      else if (w.k === 'feed:home') stack = [w];
      else {
        const i = stack.findIndex((x) => full(x) === f);
        if (i >= 0) stack.length = i + 1;
        else {
          const [pt] = (stack.at(-1) || { k: '' }).k.split('|');
          if (FEED.includes(w.k.slice(5)) && FEED.includes(pt.slice(5)) && pt.startsWith('feed:')) stack.pop();
          stack.push(w);
        }
      }
      if (!stack.length) stack = [{ k: 'feed:home' }, w];
      if (!still() && key) {
        const c = goBack.dir ? 'bk7' : 'in7';
        m.classList.remove('in7', 'bk7');
        void m.offsetWidth;
        m.classList.add(c);
        setTimeout(() => m.classList.remove(c), 380);
      }
      goBack.dir = 0;
      const len = stack.length;
      if (key && len > (chrome.len || 1))
        try {
          history.pushState({ fx: len }, '');
        } catch (e) {}
      chrome.len = len;
      key = f;
      bar.classList.remove('on');
    }
    const home = w.k === 'feed:home',
      ph0 = FX.tools.vet.me().ph,
      t = N[w.k] || 'FarmX';
    bar.innerHTML =
      (home
        ? `<div class="lgo">${MARK}</div>`
        : `<button type="button" data-x="back" aria-label="Back">${I(P.back)}</button><h1>${E(t)}</h1>`) +
      `<button type="button" data-x="chat" aria-label="Farmer chats">${I(P.chat)}${b(n('Chats'))}</button><button type="button" class="av7" data-x="me" aria-label="My details" ${ph0 ? `style="background-image:url(${ph0})"` : ''}>${ph0 ? '' : I(P.me)}</button>`;
    const cur = home
      ? 0
      : w.k === 'vet:cal' || w.k === 'vet:bk' || w.k === 'vet:call'
        ? 1
        : w.k.startsWith('feed:') && FEED.includes(w.k.slice(5))
          ? 3
          : -1;
    tab.innerHTML = [
      ['nav:feed:home', P.home, 'Home', n()],
      ['nav:vet:cal', P.cal, 'Visits', n('Visits')],
      ['add'],
      ['nav:feed:form', P.feed, 'Feed', n('Feed')],
      ['more', P.more, 'More', 0],
    ]
      .map(([x, ic, t, k], i) =>
        x === 'add'
          ? `<button type="button" class="add" data-x="add" aria-label="Create">${I(P.add)}</button>`
          : `<button type="button" data-x="${x}" ${i === cur ? 'aria-current="page"' : ''}>${I(ic)}${t}${b(k)}</button>`,
      )
      .join('');
    side(w.k);
  }
  const dn = FX.drawNav;
  let q = 0;
  FX.drawNav = (t, a) => {
    T = [t, a];
    dn(t, a);
    if (!q) {
      q = 1;
      queueMicrotask(() => {
        q = 0;
        try {
          chrome();
        } catch (e) {
          console.error(e);
        }
      });
    }
  };
  $('main').addEventListener(
    'scroll',
    () => bar.classList.toggle('on', $('main').scrollTop > 46 && !!bar.querySelector('h1')),
    { passive: true },
  );
  /* ---------- create ---------- */
  const cr = document.createElement('dialog');
  cr.id = 'crt';
  cr.setAttribute('aria-labelledby', 'crT');
  ph.append(cr);
  const C = [
    ['vet', 'cnew', 'c1', P.case, 'Case report'],
    ['vet', 'vnew', 'c2', P.vac, 'Vaccine schedule'],
    ['vet', 'new', 'c3', P.rx, 'Prescription'],
    ['feed', 'fNew', 'c4', P.feed, 'Feed formula'],
    ['vet', 'bkd:', 'c7', P.cal, 'Appointment'],
    ['nav', 'vet:labs', 'c5', P.lab, 'Lab report'],
    ['feed', 'farmNew', 'c6', P.farm, 'Farm'],
    ['nav', 'feed:farms', 'c8', P.up, 'Performance report'],
    ['nav', 'feed:check', 'c1', P.chk, 'Check a feed'],
  ];
  const openCr = () => {
    cr.innerHTML = `<div class="dh"><h2 id="crT">Create</h2><button type="button" class="b x7" data-x="crx">Close</button></div><div class="db"><div class="cr7">${C.map((c, i) => `<button type="button" data-x="cr:${i}"><i class="${c[2]}">${I(c[3])}</i>${c[4]}</button>`).join('')}</div></div>`;
    cr.showModal();
  };
  document.addEventListener(
    'click',
    (e) => {
      if (e.target === cr) return cr.close();
      const x = e.target.closest?.('[data-x]')?.dataset.x;
      if (!x) return;
      e.stopPropagation();
      buzz();
      if (x === 'back') {
        goBack.dir = 1;
        if (!goBack()) FX.nav('feed:home');
      } else if (x === 'chat') FX.nav('vet:chat');
      else if (x === 'me') FX.nav('vet:me');
      else if (x === 'add') openCr();
      else if (x === 'crx') cr.close();
      else if (x === 'more') $('allO')?.click();
      else if (x.startsWith('nav:')) {
        const t = x.slice(4);
        if (ROOT.includes(t)) stack = [{ k: 'feed:home' }];
        FX.nav(t);
      } else if (x.startsWith('cr:')) {
        const [t, a] = C[+x.slice(3)];
        cr.close();
        if (t === 'nav') FX.nav(a);
        else {
          const d = new Date();
          FX.act(
            t,
            a === 'bkd:'
              ? 'bkd:' +
                  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((v) => String(v).padStart(2, '0')).join('-')
              : a,
          );
          if (t === 'feed' && a === 'farmNew') (FX.nav('feed:farms'), FX.act('feed', 'farmNew'));
        }
      } else if (x === 'intro') intro(1);
      else if (x.startsWith('look:')) {
        LOOK.set(x.slice(5), 1);
        side(where().k);
      } else if (x === 'light') FX.act('feed', 'theme');
    },
    true,
  );
  addEventListener('popstate', () => {
    goBack.dir = 1;
    goBack();
  });
  /* ---------- splash and three pages that say what the app does ---------- */
  const O = [
    [
      'img/app-vets.webp',
      'Farm visits, start to finish',
      'Write case reports, plan vaccines and send signed prescriptions to the farmer.',
    ],
    [
      'img/v-hero.webp',
      'Medicines and vaccines at hand',
      'Doses are worked out for the flock’s age, weight and water.',
    ],
    [
      'img/app-feed.webp',
      'Feed that meets the birds’ needs',
      'Check any formula, find the cheapest mix and plan feed for every shed.',
    ],
  ];
  function intro(again) {
    let seen = 0;
    try {
      seen = localStorage.getItem('fx_intro');
    } catch (e) {}
    const d = document.createElement('div');
    d.className = 'itr';
    d.innerHTML = `<div class="spl">${MARK}</div><div class="ob"><button type="button" data-i="end">Skip</button><div class="obt" tabindex="0" aria-label="What the app does">${O.map((o) => `<section><div class="pc7"><img class="fl8" src="${o[0]}" alt=""></div><h2>${o[1]}</h2><p>${o[2]}</p></section>`).join('')}</div><div class="obf"><div aria-hidden="true">${O.map((_, i) => `<u class="${i ? '' : 'on'}"></u>`).join('')}</div><button type="button" data-i="next">Next</button></div></div>`;
    ph.append(d);
    const t = d.querySelector('.obt'),
      end = () => {
        try {
          localStorage.setItem('fx_intro', '1');
        } catch (e) {}
        d.classList.add('bye');
        setTimeout(() => d.remove(), 500);
      },
      at = () => Math.round(t.scrollLeft / t.clientWidth);
    t.addEventListener(
      'scroll',
      () => {
        const i = at();
        d.querySelectorAll('u').forEach((u, j) => u.classList.toggle('on', i === j));
        d.querySelector('[data-i=next]').textContent = i === O.length - 1 ? 'Get started' : 'Next';
      },
      { passive: true },
    );
    d.addEventListener('click', (e) => {
      const a = e.target.closest('[data-i]')?.dataset.i;
      if (!a) return;
      buzz();
      if (a === 'end' || at() >= O.length - 1) end();
      else t.scrollTo({ left: (at() + 1) * t.clientWidth, behavior: still() ? 'auto' : 'smooth' });
    });
    setTimeout(
      () => {
        seen && !again ? end() : d.classList.add('go');
      },
      still() ? 500 : 1500,
    );
  }
  /* ---------- on a computer ---------- */
  const dl = document.createElement('aside'),
    dr = document.createElement('aside');
  dl.className = dr.className = 'dk';
  ph.before(dl);
  ph.after(dr);
  function side(k) {
    if (!root.classList.contains('wide') || !FX.tools.feed || !FX.tools.vet) return;
    const F = FX.tools.feed.items(),
      cur = LOOK.cur,
      g = (t, l) =>
        `<h3>${t}</h3><ul>${l.map(([p, n]) => `<li><button type="button" data-x="nav:${p}" ${p === k ? 'aria-current="true"' : ''}>${n}</button></li>`).join('')}</ul>`;
    dl.innerHTML = `<header><img src="img/app-icon.webp" alt="FarmX Vet app icon"><h2>FarmX Vet phone app</h2><p>This is the working app. Tap anything in the phone, or choose a screen from the list.</p></header><h3>Try</h3><button type="button" class="bt7" data-x="intro">Play the intro</button><button type="button" class="bt7" data-x="light">Light or dark</button>`;
    dr.innerHTML =
      g('Start', [
        ['feed:home', 'Home'],
        ['feed:farms', 'Farms'],
      ]) +
      g(
        'Clinic',
        FX.tools.vet.items().map(([p, t]) => ['vet:' + p, t]),
      ) +
      g(
        'Feed',
        F.flat().map(([p, t]) => ['feed:' + p, t]),
      ) +
      g('You', [
        ['vet:me', 'My details'],
        ['feed:set', 'Settings'],
      ]);
  }
  function fit() {
    const W = innerWidth,
      d = W > 560;
    root.classList.toggle('desk', d);
    root.classList.toggle('wide', W >= 1120);
    requestAnimationFrame(() => {
      const r = ph.getBoundingClientRect();
      root.style.setProperty('--px', (d ? r.left : 0) + 'px');
      root.style.setProperty('--pyb', (d ? innerHeight - r.bottom : 0) + 'px');
      side(key.split('|')[0]);
    });
  }
  addEventListener('resize', fit);
  fit();
  intro();
})();

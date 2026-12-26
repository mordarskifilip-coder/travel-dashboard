window.DEFAULT_DATA = {
  "meta": {
    "currency": "PLN",
    "departure_airports": [
      "KRK",
      "KTW",
      "RZE",
      "WAW"
    ],
    "last_updated": "2026-12-26",
    "calendars": [
      {
        "id": "cal_user",
        "label": "Mój kalendarz",
        "file": "moj_kalendarz.ics",
        "block_mode": "all_day_or_keyword",
        "keywords": [
          "BLOKADA",
          "Wyjazd",
          "Praca",
          "Urlop"
        ]
      },
      {
        "id": "cal_partner",
        "label": "Kalendarz partnera",
        "file": "kalendarz_partnera.ics",
        "block_mode": "all_day_or_keyword",
        "keywords": [
          "BLOKADA",
          "Wyjazd",
          "Wyjazd służbowy",
          "Konferencja"
        ]
      }
    ],
    "blocked_dates_manual": [
      {
        "start": "2027-03-11",
        "end": "2027-03-15",
        "reason": "Wyjazd służbowy (Ola)"
      }
    ],
    "calendar_synced_at": "2026-12-26T17:25:00+01:00",
    "calendar_blocks_synced": [
      {
        "start": "2026-12-31",
        "end": "2027-01-03",
        "reason": "Wyjazd / nocleg",
        "source": "Google Calendar"
      },
      {
        "start": "2027-01-08",
        "end": "2027-01-10",
        "reason": "Wyjazd / nocleg",
        "source": "Google Calendar"
      },
      {
        "start": "2027-01-16",
        "end": "2027-01-17",
        "reason": "Zjazd / szkolenie",
        "source": "Google Calendar"
      },
      {
        "start": "2027-02-13",
        "end": "2027-02-14",
        "reason": "Zjazd / szkolenie",
        "source": "Google Calendar"
      },
      {
        "start": "2027-03-11",
        "end": "2027-03-15",
        "reason": "Wyjazd służbowy",
        "source": "Google Calendar"
      },
      {
        "start": "2027-03-20",
        "end": "2027-03-21",
        "reason": "Zjazd / szkolenie",
        "source": "Google Calendar"
      },
      {
        "start": "2027-04-03",
        "end": "2027-04-04",
        "reason": "Zjazd / szkolenie",
        "source": "Google Calendar"
      },
      {
        "start": "2027-05-08",
        "end": "2027-05-09",
        "reason": "Zjazd / szkolenie",
        "source": "Google Calendar"
      },
      {
        "start": "2027-06-12",
        "end": "2027-06-13",
        "reason": "Zjazd / szkolenie",
        "source": "Google Calendar"
      },
      {
        "start": "2027-07-30",
        "end": "2027-08-04",
        "reason": "Zaplanowany wyjazd (loty)",
        "source": "Google Calendar"
      }
    ]
  },
  "destinations": [
    {
      "id": "korea",
      "name": "Korea Południowa",
      "region": "Azja",
      "status": "Obserwuję",
      "weather_coords": {
        "lat": 37.5665,
        "lon": 126.978,
        "city": "Seul"
      },
      "good_months": [
        4,
        5,
        9,
        10
      ],
      "shoulder_months": [
        3,
        11
      ],
      "avoid_months": [
        1,
        2,
        7,
        8
      ],
      "trip_length_days": {
        "min": 10,
        "max": 14
      },
      "travel_overhead_days": 2,
      "lead_time_months": {
        "min": 4,
        "max": 7
      },
      "flights": {
        "target_deal_pln": 2100,
        "typical_price_pln": 2450,
        "max_stops": 1,
        "max_duration_hours": 18,
        "checked_bag_included": true,
        "lowest_seen_pln": 3043,
        "last_checked": "2026-12-26T00:45:00+01:00",
        "saved_offers": [
          {
            "id": "scan_korea_latest",
            "depart_date": "2027-05-18",
            "return_date": "2027-05-30",
            "airport": "KRK",
            "airline": "Scandinavian Airlines",
            "stops": 1,
            "price_pln": 3043,
            "link": "https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA1LTE4agcIARIDS1JLcgcIARIDSUNOGh4SCjIwMjctMDUtMzBqBwgBEgNJQ05yBwgBEgNLUktAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN",
            "note": "1 przesiadka CPH (2h 10m), 15h 25m (z WAW Air China 1-stop PEK 3067 zł na 19–31.05)",
            "added": "2026-12-26T00:45:00+01:00",
            "source": "google_flights"
          }
        ],
        "destination_iata": "ICN",
        "monthly_prices": {
          "4": {
            "avg_pln": 3809,
            "min_pln": 3223,
            "airport": "WAW",
            "airline": "Etihad",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA0LTA1agcIARIDV0FXcgcIARIDSUNOGh4SCjIwMjctMDQtMTdqBwgBEgNJQ05yBwgBEgNXQVdAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "5": {
            "avg_pln": 3394,
            "min_pln": 3043,
            "airport": "KRK",
            "airline": "Scandinavian Airlines",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA1LTE4agcIARIDS1JLcgcIARIDSUNOGh4SCjIwMjctMDUtMzBqBwgBEgNJQ05yBwgBEgNLUktAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "9": {
            "avg_pln": 3147,
            "min_pln": 3123,
            "airport": "WAW",
            "airline": "Finnair",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA5LTAxagcIARIDV0FXcgcIARIDSUNOGh4SCjIwMjctMDktMTNqBwgBEgNJQ05yBwgBEgNXQVdAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "10": {
            "avg_pln": 3823,
            "min_pln": 3117,
            "airport": "WAW",
            "airline": "Finnair",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTEwLTA2agcIARIDV0FXcgcIARIDSUNOGh4SCjIwMjctMTAtMThqBwgBEgNJQ05yBwgBEgNXQVdAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          }
        },
        "monthly_prices_updated_at": "2026-12-26T00:45:00+01:00"
      },
      "estimated_costs_pln_per_person": {
        "accommodation_per_night": 250,
        "transport_local_total": 600,
        "food_and_activities_per_day": 180,
        "visa_and_insurance": 150
      },
      "max_total_budget_pln_per_person": 7500,
      "local_currency": "KRW",
      "avoid_holidays": [
        {
          "name": "Chuseok (Święto Plonów)",
          "approx_window": "wrzesień/październik (ruchome)"
        },
        {
          "name": "Seollal (Nowy Rok Księżycowy)",
          "approx_window": "styczeń/luty (ruchome)"
        }
      ],
      "notes": "Dobry transport kolejowy (KTX), auto niepotrzebne. Najlepsza pogoda wiosną (kwitnienie wiśni) i jesienią.",
      "priority_months": [
        4,
        5
      ],
      "flag": "🇰🇷"
    },
    {
      "id": "china",
      "name": "Chiny",
      "region": "Azja",
      "status": "Obserwuję",
      "weather_coords": {
        "lat": 39.9042,
        "lon": 116.4074,
        "city": "Pekin"
      },
      "good_months": [
        4,
        5,
        9,
        10
      ],
      "shoulder_months": [
        3,
        11
      ],
      "avoid_months": [
        1,
        2,
        7,
        8
      ],
      "trip_length_days": {
        "min": 12,
        "max": 16
      },
      "travel_overhead_days": 2,
      "lead_time_months": {
        "min": 4,
        "max": 7
      },
      "flights": {
        "target_deal_pln": 2000,
        "typical_price_pln": 2450,
        "max_stops": 1,
        "max_duration_hours": 18,
        "checked_bag_included": true,
        "lowest_seen_pln": 2954,
        "last_checked": "2026-12-26T00:56:00+01:00",
        "saved_offers": [
          {
            "id": "scan_china_latest",
            "depart_date": "2027-10-12",
            "return_date": "2027-10-26",
            "airport": "KRK",
            "airline": "Finnair, China Southern",
            "stops": 1,
            "price_pln": 2954,
            "link": "https://www.google.com/travel/flights/search?tfs=CBwQAhoqEgoyMDI3LTEwLTEyKAFqDAgDEggvbS8wNDkxeXIMCAMSCC9tLzAxOTE0GioSCjIwMjctMTAtMjYoAWoMCAMSCC9tLzAxOTE0cgwIAxIIL20vMDQ5MXlAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN",
            "note": "PKX, 1 przesiadka (5h 10m HEL), 15h 10m; WAW→PVG 10–24.05 Austrian/Air China 3088 zł",
            "added": "2026-12-26T00:56:00+01:00",
            "source": "google_flights"
          }
        ],
        "destination_iata": "PEK",
        "monthly_prices": {
          "4": {
            "avg_pln": 4110,
            "min_pln": 3586,
            "airport": "WAW",
            "airline": "Etihad",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoqEgoyMDI3LTA0LTEwKAFqDAgDEggvbS8wODFtX3IMCAMSCC9tLzAxOTE0GioSCjIwMjctMDQtMjQoAWoMCAMSCC9tLzAxOTE0cgwIAxIIL20vMDgxbV9AAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgASgC&hl=pl&curr=PLN"
          },
          "5": {
            "avg_pln": 3626,
            "min_pln": 3088,
            "airport": "WAW",
            "airline": "Austrian, Air China",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAholEgoyMDI3LTA1LTEwKAFqDAgDEggvbS8wODFtX3IHCAESA1BWRxolEgoyMDI3LTA1LTI0KAFqBwgBEgNQVkdyDAgDEggvbS8wODFtX0ABSAFwAYIBCwj___________8BmAEB&tfu=EgoIABAAGAAgASgC&hl=pl&curr=PLN"
          },
          "9": {
            "avg_pln": 4060,
            "min_pln": 3938,
            "airport": "WAW",
            "airline": "Emirates",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoqEgoyMDI3LTA5LTEwKAFqDAgDEggvbS8wODFtX3IMCAMSCC9tLzAxOTE0GioSCjIwMjctMDktMjQoAWoMCAMSCC9tLzAxOTE0cgwIAxIIL20vMDgxbV9AAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgASgC&hl=pl&curr=PLN"
          },
          "10": {
            "avg_pln": 4420,
            "min_pln": 2954,
            "airport": "KRK",
            "airline": "Finnair, China Southern",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoqEgoyMDI3LTEwLTEyKAFqDAgDEggvbS8wNDkxeXIMCAMSCC9tLzAxOTE0GioSCjIwMjctMTAtMjYoAWoMCAMSCC9tLzAxOTE0cgwIAxIIL20vMDQ5MXlAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          }
        },
        "monthly_prices_updated_at": "2026-12-26T00:56:00+01:00"
      },
      "estimated_costs_pln_per_person": {
        "accommodation_per_night": 200,
        "transport_local_total": 750,
        "food_and_activities_per_day": 140,
        "visa_and_insurance": 180
      },
      "max_total_budget_pln_per_person": 7000,
      "local_currency": "CNY",
      "avoid_holidays": [
        {
          "name": "Golden Week",
          "approx_window": "1-7 października"
        },
        {
          "name": "Święto Pracy",
          "approx_window": "1-5 maja"
        },
        {
          "name": "Chiński Nowy Rok",
          "approx_window": "styczeń/luty (ruchome)"
        }
      ],
      "notes": "Koniecznie unikać Golden Week i majówki ze względu na gigantyczne tłumy i 2x wyższe ceny.",
      "priority_months": [
        5,
        10
      ],
      "flag": "🇨🇳"
    },
    {
      "id": "madeira",
      "name": "Madera",
      "region": "Europa",
      "status": "Obserwuję",
      "weather_coords": {
        "lat": 32.6476,
        "lon": -16.9087,
        "city": "Funchal"
      },
      "good_months": [
        3,
        4,
        5,
        6,
        9,
        10
      ],
      "shoulder_months": [
        2,
        11
      ],
      "avoid_months": [
        1,
        12
      ],
      "trip_length_days": {
        "min": 6,
        "max": 8
      },
      "travel_overhead_days": 0,
      "lead_time_months": {
        "min": 1.5,
        "max": 3.5
      },
      "flights": {
        "target_deal_pln": 750,
        "typical_price_pln": 1100,
        "max_stops": 1,
        "max_duration_hours": 8,
        "checked_bag_included": false,
        "lowest_seen_pln": 741,
        "last_checked": "2026-12-26T00:45:00+01:00",
        "saved_offers": [
          {
            "id": "scan_madeira_latest",
            "depart_date": "2027-03-17",
            "return_date": "2027-03-24",
            "airport": "WAW",
            "airline": "Wizz Air",
            "stops": 0,
            "price_pln": 741,
            "link": "https://www.google.com/travel/flights/search?tfs=CBwQAhogEgoyMDI3LTAzLTE3KABqBwgBEgNXQVdyBwgBEgNGTkMaIBIKMjAyNy0wMy0yNCgBagcIARIDRk5DcgcIARIDV0FXQAFIAXABggELCP___________wGYAQE&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN",
            "note": "bezpośredni 5h 30m (oddzielne bilety; standardowo 788 zł), mały bagaż osobisty",
            "added": "2026-12-26T00:45:00+01:00",
            "source": "google_flights"
          }
        ],
        "destination_iata": "FNC",
        "monthly_prices": {
          "3": {
            "avg_pln": 658,
            "min_pln": 557,
            "airport": "KTW",
            "airline": "Wizz Air, easyJet",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTAzLTAzagcIARIDS1RXcgcIARIDRk5DGh4SCjIwMjctMDMtMTBqBwgBEgNGTkNyBwgBEgNLVFdAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "4": {
            "avg_pln": 772,
            "min_pln": 734,
            "airport": "WAW",
            "airline": "Wizz Air",
            "stops": 0,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhogEgoyMDI3LTA0LTA3KAFqBwgBEgNXQVdyBwgBEgNGTkMaIBIKMjAyNy0wNC0xNCgBagcIARIDRk5DcgcIARIDV0FXQAFIAXABggELCP___________wGYAQE&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "5": {
            "avg_pln": 1165,
            "min_pln": 965,
            "airport": "KRK",
            "airline": "easyJet",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA1LTEyagcIARIDS1JLcgcIARIDRk5DGh4SCjIwMjctMDUtMTlqBwgBEgNGTkNyBwgBEgNLUktAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "6": {
            "avg_pln": 1011,
            "min_pln": 956,
            "airport": "WAW",
            "airline": "Wizz Air",
            "stops": 0,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTAyagcIARIDV0FXcgcIARIDRk5DGh4SCjIwMjctMDYtMDlqBwgBEgNGTkNyBwgBEgNXQVdAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "9": {
            "avg_pln": 984,
            "min_pln": 984,
            "airport": "WAW",
            "airline": "KLM, Transavia",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA5LTE1agcIARIDV0FXcgcIARIDRk5DGh4SCjIwMjctMDktMjJqBwgBEgNGTkNyBwgBEgNXQVdAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "10": {
            "avg_pln": 944,
            "min_pln": 922,
            "airport": "WAW",
            "airline": "KLM, Transavia",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTEwLTEzagcIARIDV0FXcgcIARIDRk5DGh4SCjIwMjctMTAtMjBqBwgBEgNGTkNyBwgBEgNXQVdAAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          }
        },
        "monthly_prices_updated_at": "2026-12-26T00:45:00+01:00"
      },
      "estimated_costs_pln_per_person": {
        "accommodation_per_night": 260,
        "transport_local_total": 700,
        "food_and_activities_per_day": 180,
        "visa_and_insurance": 80
      },
      "max_total_budget_pln_per_person": 4500,
      "local_currency": "EUR",
      "avoid_holidays": [
        {
          "name": "Wielkanoc i Festiwal Kwiatów",
          "approx_window": "kwiecień/maj (wyższe ceny hoteli)"
        }
      ],
      "notes": "Wynajem auta mocno wskazany (uwzględniony w transport_local_total jako szacunek na osobę przy 2 os. z pełnym ubezpieczeniem i paliwem).",
      "priority_months": [
        3,
        4
      ],
      "flag": "🇵🇹"
    },
    {
      "id": "scotland",
      "name": "Szkocja (road trip)",
      "region": "Europa",
      "status": "Obserwuję",
      "weather_coords": {
        "lat": 55.9533,
        "lon": -3.1883,
        "city": "Edynburg"
      },
      "good_months": [
        5,
        6,
        7,
        8,
        9
      ],
      "shoulder_months": [
        4,
        10
      ],
      "avoid_months": [
        1,
        2,
        3,
        11,
        12
      ],
      "trip_length_days": {
        "min": 7,
        "max": 10
      },
      "travel_overhead_days": 0,
      "lead_time_months": {
        "min": 1.5,
        "max": 3.5
      },
      "flights": {
        "target_deal_pln": 450,
        "typical_price_pln": 750,
        "max_stops": 0,
        "max_duration_hours": 3.5,
        "checked_bag_included": false,
        "lowest_seen_pln": 479,
        "last_checked": "2026-12-26T00:45:00+01:00",
        "saved_offers": [
          {
            "id": "scan_scotland_latest",
            "depart_date": "2027-05-05",
            "return_date": "2027-05-12",
            "airport": "KRK",
            "airline": "Ryanair",
            "stops": 0,
            "price_pln": 479,
            "link": "https://www.google.com/travel/flights/search?tfs=CBwQAhogEgoyMDI3LTA1LTA1KABqBwgBEgNLUktyBwgBEgNFREkaIBIKMjAyNy0wNS0xMigAagcIARIDRURJcgcIARIDS1JLQAFIAXABggELCP___________wGYAQE&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN",
            "note": "bezpośredni 2h 50m (multi-source; standardowo 491 zł), mały bagaż pod fotel",
            "added": "2026-12-26T00:45:00+01:00",
            "source": "google_flights"
          }
        ],
        "destination_iata": "EDI",
        "monthly_prices": {
          "5": {
            "avg_pln": 671,
            "min_pln": 479,
            "airport": "KRK",
            "airline": "Ryanair",
            "stops": 0,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhogEgoyMDI3LTA1LTA1KABqBwgBEgNLUktyBwgBEgNFREkaIBIKMjAyNy0wNS0xMigAagcIARIDRURJcgcIARIDS1JLQAFIAXABggELCP___________wGYAQE&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "6": {
            "avg_pln": 727,
            "min_pln": 642,
            "airport": "KRK",
            "airline": "Ryanair",
            "stops": 0,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhogEgoyMDI3LTA2LTAyKABqBwgBEgNLUktyBwgBEgNFREkaIBIKMjAyNy0wNi0wOSgAagcIARIDRURJcgcIARIDS1JLQAFIAXABggELCP___________wGYAQE&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "7": {
            "avg_pln": 901,
            "min_pln": 883,
            "airport": "KRK",
            "airline": "Ryanair",
            "stops": 0,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhogEgoyMDI3LTA3LTA3KABqBwgBEgNLUktyBwgBEgNFREkaIBIKMjAyNy0wNy0xNCgAagcIARIDRURJcgcIARIDS1JLQAFIAXABggELCP___________wGYAQE&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "9": {
            "avg_pln": 727,
            "min_pln": 606,
            "airport": "KRK",
            "airline": "easyJet",
            "stops": 0,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhogEgoyMDI3LTA5LTE1KABqBwgBEgNLUktyBwgBEgNFREkaIBIKMjAyNy0wOS0yMigAagcIARIDRURJcgcIARIDS1JLQAFIAXABggELCP___________wGYAQE&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          }
        },
        "monthly_prices_updated_at": "2026-12-26T00:45:00+01:00"
      },
      "estimated_costs_pln_per_person": {
        "accommodation_per_night": 350,
        "transport_local_total": 950,
        "food_and_activities_per_day": 220,
        "visa_and_insurance": 120
      },
      "max_total_budget_pln_per_person": 5500,
      "local_currency": "GBP",
      "avoid_holidays": [
        {
          "name": "Edinburgh Fringe Festival",
          "approx_window": "sierpień (bardzo drogie noclegi w Edynburgu)"
        }
      ],
      "notes": "Wymagane UK ETA (ujęte w visa_and_insurance). W cenie transportu szacunek za auto z pełnym ubezpieczeniem i paliwem na osobę.",
      "priority_months": [
        5,
        9
      ],
      "flag": "🏴󠁧󠁢󠁳󠁣󠁴󠁿"
    },
    {
      "id": "usa_nyc",
      "name": "USA – Nowy Jork",
      "region": "Ameryka Północna",
      "status": "Obserwuję",
      "weather_coords": {
        "lat": 40.7128,
        "lon": -74.006,
        "city": "Nowy Jork"
      },
      "good_months": [
        4,
        5,
        6,
        9,
        10
      ],
      "shoulder_months": [
        3,
        11
      ],
      "avoid_months": [
        1,
        2,
        7,
        8,
        12
      ],
      "trip_length_days": {
        "min": 7,
        "max": 10
      },
      "travel_overhead_days": 2,
      "lead_time_months": {
        "min": 3,
        "max": 7
      },
      "flights": {
        "target_deal_pln": 1900,
        "typical_price_pln": 2600,
        "max_stops": 1,
        "max_duration_hours": 14,
        "checked_bag_included": false,
        "lowest_seen_pln": 2129,
        "last_checked": "2026-12-26T00:56:00+01:00",
        "saved_offers": [
          {
            "id": "scan_usa_nyc_latest",
            "depart_date": "2027-05-12",
            "return_date": "2027-05-20",
            "airport": "WAW",
            "airline": "Finnair, British Airways, American",
            "stops": 1,
            "price_pln": 2129,
            "link": "https://www.google.com/travel/flights/search?tfs=CBwQAhorEgoyMDI3LTA1LTEyKAFqDAgDEggvbS8wODFtX3INCAISCS9tLzAyXzI4NhorEgoyMDI3LTA1LTIwKAFqDQgCEgkvbS8wMl8yODZyDAgDEggvbS8wODFtX0ABSAFwAYIBCwj___________8BmAEB&tfu=EgYIABAAGAA&hl=pl&curr=PLN",
            "note": "JFK/EWR, 1 przesiadka (~12h), mieści się w limicie 7–10 dni i ≤ 14h (tańsza alternatywa z długą przesiadką 28h TAP: 2043 zł w kwietniu)",
            "added": "2026-12-26T00:56:00+01:00",
            "source": "google_flights"
          }
        ],
        "destination_iata": "NYC",
        "monthly_prices": {
          "4": {
            "avg_pln": 2205,
            "min_pln": 2043,
            "airport": "WAW",
            "airline": "Tap Air Portugal",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhorEgoyMDI3LTA0LTE0KAFqDAgDEggvbS8wODFtX3INCAISCS9tLzAyXzI4NhorEgoyMDI3LTA0LTI0KAFqDQgCEgkvbS8wMl8yODZyDAgDEggvbS8wODFtX0ABSAFwAYIBCwj___________8BmAEB&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "5": {
            "avg_pln": 2175,
            "min_pln": 2129,
            "airport": "WAW",
            "airline": "Finnair, BA, American",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhorEgoyMDI3LTA1LTEyKAFqDAgDEggvbS8wODFtX3INCAISCS9tLzAyXzI4NhorEgoyMDI3LTA1LTIwKAFqDQgCEgkvbS8wMl8yODZyDAgDEggvbS8wODFtX0ABSAFwAYIBCwj___________8BmAEB&tfu=EgYIABAAGAA&hl=pl&curr=PLN"
          },
          "6": {
            "avg_pln": 2400,
            "min_pln": 2129,
            "airport": "WAW",
            "airline": "Finnair, BA, American",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhorEgoyMDI3LTA2LTA5KAFqDAgDEggvbS8wODFtX3INCAISCS9tLzAyXzI4NhorEgoyMDI3LTA2LTE3KAFqDQgCEgkvbS8wMl8yODZyDAgDEggvbS8wODFtX0ABSAFwAYIBCwj___________8BmAEB&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "9": {
            "avg_pln": 2320,
            "min_pln": 2140,
            "airport": "WAW",
            "airline": "Finnair, American",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhorEgoyMDI3LTA5LTE1KAFqDAgDEggvbS8wODFtX3INCAISCS9tLzAyXzI4NhorEgoyMDI3LTA5LTIzKAFqDQgCEgkvbS8wMl8yODZyDAgDEggvbS8wODFtX0ABSAFwAYIBCwj___________8BmAEB&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "10": {
            "avg_pln": 2315,
            "min_pln": 2129,
            "airport": "WAW",
            "airline": "Finnair, BA, Iberia, AA",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhorEgoyMDI3LTEwLTEzKAFqDAgDEggvbS8wODFtX3INCAISCS9tLzAyXzI4NhorEgoyMDI3LTEwLTIxKAFqDQgCEgkvbS8wMl8yODZyDAgDEggvbS8wODFtX0ABSAFwAYIBCwj___________8BmAEB&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          }
        },
        "monthly_prices_updated_at": "2026-12-26T00:56:00+01:00"
      },
      "estimated_costs_pln_per_person": {
        "accommodation_per_night": 550,
        "transport_local_total": 250,
        "food_and_activities_per_day": 300,
        "visa_and_insurance": 350
      },
      "max_total_budget_pln_per_person": 9500,
      "local_currency": "USD",
      "avoid_holidays": [
        {
          "name": "Memorial Day Weekend",
          "approx_window": "koniec maja"
        },
        {
          "name": "Labor Day Weekend",
          "approx_window": "początek września"
        },
        {
          "name": "Thanksgiving & Black Friday",
          "approx_window": "koniec listopada"
        }
      ],
      "notes": "Wymagana ESTA oraz wysokie ubezpieczenie medyczne (KL). Auto zbędne – metro i pociągi. Bardzo drogie noclegi w porównaniu do innych miast.",
      "priority_months": [
        4,
        5
      ],
      "flag": "🇺🇸"
    },
    {
      "id": "usa_chicago",
      "name": "USA – Chicago",
      "region": "Ameryka Północna",
      "status": "Obserwuję",
      "weather_coords": {
        "lat": 41.8781,
        "lon": -87.6298,
        "city": "Chicago"
      },
      "good_months": [
        5,
        6,
        9,
        10
      ],
      "shoulder_months": [
        4,
        7,
        8
      ],
      "avoid_months": [
        1,
        2,
        3,
        11,
        12
      ],
      "trip_length_days": {
        "min": 7,
        "max": 12
      },
      "travel_overhead_days": 2,
      "lead_time_months": {
        "min": 3,
        "max": 7
      },
      "flights": {
        "target_deal_pln": 2000,
        "typical_price_pln": 2800,
        "max_stops": 1,
        "max_duration_hours": 14,
        "checked_bag_included": false,
        "lowest_seen_pln": 2126,
        "last_checked": "2026-12-26T00:56:00+01:00",
        "saved_offers": [
          {
            "id": "scan_usa_chicago_latest",
            "depart_date": "2027-05-12",
            "return_date": "2027-05-20",
            "airport": "WAW",
            "airline": "Finnair, British Airways, American, Iberia",
            "stops": 1,
            "price_pln": 2126,
            "link": "https://www.google.com/travel/flights/search?tfs=CBwQAhoqEgoyMDI3LTA1LTEyKAFqDAgDEggvbS8wODFtX3IMCAMSCC9tLzAxX2Q0GioSCjIwMjctMDUtMjAoAWoMCAMSCC9tLzAxX2Q0cgwIAxIIL20vMDgxbV9AAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN",
            "note": "ORD, 1 przesiadka HEL (45m), 11h 50m",
            "added": "2026-12-26T00:56:00+01:00",
            "source": "google_flights"
          }
        ],
        "destination_iata": "ORD",
        "monthly_prices": {
          "5": {
            "avg_pln": 2250,
            "min_pln": 2126,
            "airport": "WAW",
            "airline": "Finnair, BA, American, Iberia",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoqEgoyMDI3LTA1LTEyKAFqDAgDEggvbS8wODFtX3IMCAMSCC9tLzAxX2Q0GioSCjIwMjctMDUtMjAoAWoMCAMSCC9tLzAxX2Q0cgwIAxIIL20vMDgxbV9AAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "6": {
            "avg_pln": 3010,
            "min_pln": 2809,
            "airport": "WAW",
            "airline": "Finnair, American, Iberia",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoqEgoyMDI3LTA2LTA5KAFqDAgDEggvbS8wODFtX3IMCAMSCC9tLzAxX2Q0GioSCjIwMjctMDYtMTcoAWoMCAMSCC9tLzAxX2Q0cgwIAxIIL20vMDgxbV9AAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "9": {
            "avg_pln": 2450,
            "min_pln": 2137,
            "airport": "WAW",
            "airline": "Finnair, American",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoqEgoyMDI3LTA5LTE1KAFqDAgDEggvbS8wODFtX3IMCAMSCC9tLzAxX2Q0GioSCjIwMjctMDktMjMoAWoMCAMSCC9tLzAxX2Q0cgwIAxIIL20vMDgxbV9AAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          },
          "10": {
            "avg_pln": 2640,
            "min_pln": 2225,
            "airport": "WAW",
            "airline": "BA, American, Iberia",
            "stops": 1,
            "url": "https://www.google.com/travel/flights/search?tfs=CBwQAhoqEgoyMDI3LTEwLTE0KAFqDAgDEggvbS8wODFtX3IMCAMSCC9tLzAxX2Q0GioSCjIwMjctMTAtMjMoAWoMCAMSCC9tLzAxX2Q0cgwIAxIIL20vMDgxbV9AAUgBcAGCAQsI____________AZgBAQ&tfu=EgoIABAAGAAgAigB&hl=pl&curr=PLN"
          }
        },
        "monthly_prices_updated_at": "2026-12-26T00:56:00+01:00"
      },
      "estimated_costs_pln_per_person": {
        "accommodation_per_night": 380,
        "transport_local_total": 1200,
        "food_and_activities_per_day": 250,
        "visa_and_insurance": 380
      },
      "max_total_budget_pln_per_person": 9500,
      "local_currency": "USD",
      "avoid_holidays": [
        {
          "name": "Memorial Day Weekend",
          "approx_window": "koniec maja"
        },
        {
          "name": "Independence Day",
          "approx_window": "początek lipca"
        },
        {
          "name": "Labor Day Weekend",
          "approx_window": "początek września"
        }
      ],
      "notes": "Świetna baza startowa pod road trip wokół Wielkich Jezior lub na północ. Wymagana ESTA i ubezpieczenie KL. Zimą bardzo silny wiatr i mróz.",
      "priority_months": [
        5,
        9
      ],
      "flag": "🇺🇸"
    }
  ]
};

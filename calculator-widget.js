// Usage:
// 1) Host this file on your server.
// 2) Add a target <div id="cavendish-calculator"></div> on the page.
// 3) Include this script and call CavendishCalculator.init({ targetId, currency })
(function (window, document) {
  'use strict';

  // Prevent double-loading
  if (window.CavendishCalculator) return;

  // Utility helpers
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const formatCurrency = (amount, currency) =>
    currency +
    (typeof amount === 'number'
      ? amount.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : '0.00');

  // Default configuration & example prices
  const DEFAULT_CONFIG = {
    currency: '£',
    prices: {
      perGuest: { standard: 45, premium: 75 },
      hours: { 2: 0, 4: 200, 6: 350 },
      photographer: { none: 0, basic: 300, pro: 700 },
      videographer: { none: 0, basic: 300, pro: 700 },
      barService: { none: 0, cash: 0, 'open-per-head': 10 },
      welcomeDrinksPerHead: { none: 0, glass: 3, bottle: 6 },
      transport: { none: 0, local: 150, longDistance: 300 },
      entertainment: {
        'In-house DJ': 250,
        Saxophonist: 300,
        'Popular roadshow': 450,
        'Belly dancers': 400,
        Magician: 200,
        'Bollywood dancers': 500,
        'Basic liveband': 600,
        'Cocktail barman': 180,
        'String quartet': 550,
        'Party casino': 350,
        'No Entertainment': 0,
        "Don't Know Yet": 0,
      },
      decoration: {
        'Chivari chairs': 3, // per guest
        'Flower wall': 250,
        'Floral stages': 400,
        'LED stage': 350,
        'Extended LED dance floor': 500,
        'Wall lights': 200,
        'Chair covers': 1.5, // per guest
        Sashes: 1, // per guest
        'Table runners': 120,
        Chuppah: 300,
        'Illuminated bar': 250,
        'Flower vases': 80,
        'Mood lighting': 180,
        'LED dance floor': 400,
        Candleabra: 150,
        Walkway: 200,
        'Basic Mandap': 400,
        'Deluxe mandap': 700,
        'Stage - Sofa Set': 300,
        'Head table': 180,
        'Moroccan Souk Theme': 600,
        'Winter wonderland Theme': 650,
        'Hollywood Glamour theme': 650,
        'Bollywood dreams Theme': 700,
        'Arabian Nights Theme': 700,
        'Flowers including fresh flowers': 250,
      },
      additional: {
        'Toast Master': 150,
        'Champagne Fountain': 280,
        'Ice sculpture': 350,
        Canapes: 4, // per guest
        'Chocolate fountain': 220,
        'Fruit Display': 120,
        'Personalised Stationary': 150,
        'Indoor sparkler fireworks': 180,
        'Indoor Fog machine': 100,
        'Disco ball': 80,
      },
    },
  };

  // Template / styles
  const WIDGET_CSS = `
    .cavendish-calc {
        font-family: 'Marcellus SC', 'Times New Roman', Times, serif;
        color: #2d3748;
        max-width: 1200px;
        margin: 24px auto;
        padding: 20px;
        background: transparent;
    }

    .cavendish-calc * {
        box-sizing: border-box;
    }

    .cav-header {
        text-align: center;
        margin-bottom: 32px;
    }

    .cavendish-calc h2 {
        font-size: 32px;
        font-weight: 700;
        margin-bottom: 12px;
        color: #1a202c;
    }

    .cavendish-calc p.lead {
        text-align: center;
        color: #718096;
        font-size: 16px;
        margin-bottom: 8px;
    }

    /* Progress bar */
    .cav-progress-container {
        max-width: 600px;
        margin: 0 auto 32px;
        background: #e2e8f0;
        height: 8px;
        border-radius: 999px;
        overflow: hidden;
    }

    .cav-progress-bar {
        height: 100%;
        background: linear-gradient(90deg, #719052 0%, #8aa968 100%);
        transition: width 0.3s ease;
        border-radius: 999px;
    }

    .cav-progress-text {
        text-align: center;
        color: #718096;
        font-size: 14px;
        margin-top: 8px;
    }

    /* Card-based layout */
    .cav-cards-container {
        display: grid;
        grid-template-columns: 1fr;
        gap: 20px;
        max-width: 800px;
        margin: 0 auto;
    }

    @media(min-width: 900px) {
        .cav-cards-container {
            grid-template-columns: 1fr;
            max-width: 700px;
        }
    }

    .cav-card {
        background: #ffffff;
        padding: 28px;
        position: relative;
        border: 1px solid #e2e8f0;
    }

    .cav-card.hidden {
        display: none;
    }

    .cav-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding-bottom: 16px;
        border-bottom: 2px solid #e2e8f0;
    }

    .cav-card-title {
        font-size: 20px;
        font-weight: 700;
        color: #55713A;
        margin: 0;
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .cav-card-badge {
        display: inline-block;
        width: 32px;
        height: 32px;
        background: linear-gradient(135deg, #719052 0%, #8aa968 100%);
        color: white;
        border-radius: 50%;
        text-align: center;
        line-height: 32px;
        font-size: 14px;
        font-weight: 600;
    }

    .cav-skip-btn {
        background: transparent;
        color: #718096;
        border: 1px solid #cbd5e0;
        padding: 8px 16px;
        border-radius: 20px;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.2s ease;
        font-family: 'Times New Roman', Times, serif;
    }

    .cav-skip-btn:hover {
        background: #f7fafc;
        color: #4a5568;
        border-color: #a0aec0;
    }

    .cav-card-subtitle {
        color: #55713A;
        font-size: 14px;
        margin-bottom: 20px;
    }

    .cav-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 20px;
    }

    @media(min-width: 600px) {
        .cav-grid.cols-2 {
            grid-template-columns: repeat(2, 1fr);
        }

        .cav-grid.cols-3 {
            grid-template-columns: repeat(3, 1fr);
        }
    }

    .cav-field {
        display: flex;
        flex-direction: column;
    }

    .cav-field label {
        font-size: 14px;
        margin-bottom: 8px;
        color: #719052;
    }

    .cav-field label.required::after {
        content: " *";
        color: #ff6600;
    }

    .cav-input,
    .cav-select,
    .cav-text {
        height: 60px;
        padding: 12px 16px;
        border-radius: 30px;
        border: 2px solid #e2e8f0;
        outline: none;
        font-size: 15px;
        background: #fff;
        transition: all 0.2s ease;
        font-family: 'Times New Roman', Times, serif;
    }

    .cav-input:focus,
    .cav-select:focus,
    .cav-text:focus {
        border-color: #8aa968;
        box-shadow: 0 0 0 3px rgba(255, 102, 0, 0.1);
    }

    .cav-select {
        appearance: none;
        -webkit-appearance: none;
        background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path fill="%234a5568" d="M4 6l4 4 4-4z"/></svg>');
        background-repeat: no-repeat;
        background-position: right 12px center;
        background-size: 16px;
        padding-right: 40px;
        color: #848484;
        cursor: pointer;
    }

    .cav-select.placeholder {
        color: #a0aec0;
    }

    .cav-select option {
        color: #2d3748;
    }

    .cav-checkboxes {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 12px;
        margin: 10px 0;
    }

    .cav-checkboxes label {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
        background: #fff;
    }

    .cav-checkboxes label:hover {
        border-color: #cbd5e0;
        background: #f7fafc;
    }

    .cav-checkboxes input[type="checkbox"]:checked+span {
        font-weight: 400;
        color: #2d3748;
        
    }

    .cav-checkboxes label:has(input:checked) {
        border-color: #cbd5e0;
        background: #fff;
    }
.cav-checkboxes input[type="checkbox"]:checked::after {
    content: '';
    position: absolute !important;
    top: 50% !important;
    left: 50% !important;
    transform: translate(-50%, -50%) !important;
    width: 10px !important;
    height: 10px !important;
    background: #000 !important;
    border-radius: 50% !important;
    display: block !important;
    pointer-events: none !important;
}

.cav-checkboxes input[type="checkbox"] {
    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    width: 20px !important;
    height: 20px !important;
    min-width: 20px !important;
    max-width: 20px !important;
    min-height: 20px !important;
    max-height: 20px !important;
    border: 2px solid #cbd5e0 !important;
    border-radius: 6px !important;
    outline: none;
    position: relative !important;
    background: #fff !important;
    transition: all 0.2s ease;
    box-sizing: border-box !important;
    padding: 0 !important;
    margin: 0 !important;
    flex-shrink: 0 !important;
}
    .cav-checkboxes input[type="checkbox"]:checked {
        background: #fff;
        border-color: #cbd5e0;
    }

  

    /* Summary card */
    .cav-summary-card {
        position: sticky;
        top: 20px;
        height: fit-content;
    }

    .cav-summary-card h3 {
        margin: 0 0 16px 0;
        color: #1a202c;
        font-size: 20px;
    }

    .cav-summary-item {
        display: flex;
        justify-content: space-between;
        padding: 10px 0;
        color: #4a5568;
        font-size: 14px;
        border-bottom: 1px solid #e2e8f0;
    }

    .cav-summary-item:last-child {
        border-bottom: none;
    }

    .cav-total {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        border-radius: 12px;
        background: linear-gradient(135deg, #fff5f0 0%, #ffe8df 100%);
        margin-top: 20px;
        font-size: 22px;
        font-weight: 700;
        color: #ff6600;
        border: 2px solid #ffd4c3;
    }

    .cav-per-head {
        text-align: center;
        color: #718096;
        font-size: 13px;
        margin-top: 10px;
    }

    .cav-button {
        background: linear-gradient(135deg, #ff6600 0%, #ff8833 100%);
        color: #fff;
        border: none;
        padding: 14px 28px;
        border-radius: 30px;
        cursor: pointer;
        font-size: 16px;
        font-weight: 600;
        margin-top: 18px;
        width: 100%;
        transition: all 0.2s ease;
        box-shadow: 0 4px 6px rgba(255, 102, 0, 0.2);
        font-family: 'Times New Roman', Times, serif;
    }

    .cav-button:hover {
        transform: translateY(-1px);
        box-shadow: 0 6px 8px rgba(255, 102, 0, 0.3);
    }

    .cav-button:active {
        transform: translateY(0);
    }

    .cav-small {
        font-size: 12px;
        color: #a0aec0;
        margin-top: 8px;
        text-align: center;
    }

    /* Receipt/Quotation Styles */
    .cav-receipt-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        overflow-y: auto;
    }

    .cav-receipt-container {
        background: #fff;
        max-width: 800px;
        width: 100%;
        border-radius: 8px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        position: relative;
        max-height: 90vh;
        overflow-y: auto;
    }

    .cav-receipt {
        padding: 40px;
    }

    .cav-receipt-header {
        text-align: center;
        border-bottom: 3px solid #55713A;
        padding-bottom: 20px;
        margin-bottom: 30px;
    }

    .cav-receipt-header h2 {
        font-size: 32px;
        color: #55713A;
        margin: 0 0 10px 0;
    }

    .cav-receipt-header p {
        color: #718096;
        margin: 5px 0;
        font-size: 14px;
    }

    .cav-receipt-section {
        margin-bottom: 30px;
    }

    .cav-receipt-section h3 {
        font-size: 18px;
        color: #55713A;
        margin: 0 0 15px 0;
        padding-bottom: 8px;
        border-bottom: 2px solid #e2e8f0;
    }

    .cav-receipt-row {
        display: flex;
        justify-content: space-between;
        padding: 10px 0;
        border-bottom: 1px solid #f7fafc;
        font-size: 15px;
    }

    .cav-receipt-row.subtotal {
        font-weight: 600;
        color: #2d3748;
        margin-top: 10px;
        padding-top: 15px;
        border-top: 2px solid #e2e8f0;
    }

    .cav-receipt-row .item-name {
        color: #4a5568;
        flex: 1;
    }

    .cav-receipt-row .item-detail {
        color: #718096;
        font-size: 13px;
        margin-left: 10px;
    }

    .cav-receipt-row .item-price {
        color: #2d3748;
        font-weight: 500;
        min-width: 100px;
        text-align: right;
    }

    .cav-receipt-total {
        background: linear-gradient(135deg, #55713A 0%, #719052 100%);
        color: white;
        padding: 20px;
        border-radius: 8px;
        margin-top: 30px;
    }

    .cav-receipt-total-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 28px;
        font-weight: 700;
    }

    .cav-receipt-perhead {
        text-align: right;
        margin-top: 10px;
        font-size: 14px;
        opacity: 0.9;
    }

    .cav-receipt-footer {
        text-align: center;
        padding-top: 20px;
        margin-top: 20px;
        border-top: 2px solid #e2e8f0;
        color: #718096;
        font-size: 13px;
    }

    .cav-receipt-actions {
        display: flex;
        gap: 12px;
        margin-top: 30px;
        flex-wrap: wrap;
    }

    .cav-receipt-btn {
        flex: 1;
        min-width: 150px;
        padding: 14px 24px;
        border-radius: 30px;
        cursor: pointer;
        font-size: 15px;
        font-weight: 600;
        border: none;
        transition: all 0.2s ease;
        font-family: 'Times New Roman', Times, serif;
    }

    .cav-receipt-btn.primary {
        background: linear-gradient(135deg, #C94003 0%, #ff6600 100%);
        color: white;
    }

    .cav-receipt-btn.primary:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(201, 64, 3, 0.3);
    }

    .cav-receipt-btn.secondary {
        background: #e2e8f0;
        color: #4a5568;
    }

    .cav-receipt-btn.secondary:hover {
        background: #cbd5e0;
    }

    .cav-receipt-close {
        position: absolute;
        top: 15px;
        right: 15px;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: #e2e8f0;
        border: none;
        cursor: pointer;
        font-size: 24px;
        color: #4a5568;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }

    .cav-receipt-close:hover {
        background: #cbd5e0;
        transform: rotate(90deg);
    }

    @media(max-width: 600px) {
        .cav-receipt {
            padding: 20px;
        }

        .cav-receipt-header h2 {
            font-size: 24px;
        }

        .cav-receipt-row {
            font-size: 14px;
            flex-wrap: wrap;
        }

        .cav-receipt-row .item-price {
            min-width: auto;
        }

        .cav-receipt-actions {
            flex-direction: column;
        }

        .cav-receipt-btn {
            width: 100%;
        }
    }

    /* Navigation buttons */
    .cav-card-footer {
        margin-top: 24px;
        display: flex;
        gap: 12px;
        justify-content: space-between;
    }

    .cav-nav-btn {
        flex: 1;
        padding: 12px 24px;
        border-radius: 30px;
        cursor: pointer;
        font-size: 15px;
        font-weight: 600;
        transition: all 0.2s ease;
        border: none;
        font-family: 'Times New Roman', Times, serif;
    }

    .cav-nav-btn.primary {
        background: linear-gradient(135deg, #C94003 0%, #C94003 100%);
        height: 50px;
        color: white;
    }

    .cav-nav-btn.primary:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 6px rgba(255, 102, 0, 0.3);
    }

    .cav-nav-btn.secondary {
        background: #e2e8f0;
        color: #4a5568;
    }

    .cav-nav-btn.secondary:hover {
        background: #cbd5e0;
    }

    .cav-nav-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    @media(max-width: 899px) {
        .cav-summary-card {
            position: relative;
            top: 0;
        }
    }

    /* Mobile Responsive Improvements */
    @media(max-width: 600px) {
        .cavendish-calc {
            padding: 12px;
        }

        .cavendish-calc h2 {
            font-size: 24px;
        }

        .cav-card {
            padding: 20px;
        }

        .cav-grid.cols-2,
        .cav-grid.cols-3 {
            grid-template-columns: 1fr !important;
        }

        .cav-checkboxes {
            grid-template-columns: 1fr;
        }

        .cav-card-footer {
            flex-direction: column;
        }

        .cav-nav-btn {
            width: 100%;
        }

        .cav-card-title {
            font-size: 18px;
        }

        .cav-progress-container {
            max-width: 100%;
        }
    }

    @media(max-width: 400px) {

        .cav-input,
        .cav-select {
            font-size: 14px;
            padding: 10px 14px;
        }

        .cav-card {
            padding: 16px;
        }
    }
`;

  // HTML skeleton
  function renderSkeleton(container, currency) {
    container.innerHTML = `
      <div class="cavendish-calc" aria-live="polite">
        <div class="cav-header">
          <h2>Calculate the cost of your event</h2>
          <p class="lead">Complete the details below and get your quote in minutes</p>
          <div class="cav-progress-container">
            <div class="cav-progress-bar" id="cv_progress" style="width: 0%"></div>
          </div>
          <div class="cav-progress-text" id="cv_progress_text">Step 1 of 7</div>
        </div>

        <div class="cav-cards-container">
          <div class="cav-form-cards">
            <!-- Card 1: Event Basics -->
            <div class="cav-card" id="card_1">
              <div class="cav-card-header">
                <h3 class="cav-card-title">
                  <span class="cav-card-badge">1</span>
                  Event Basics
                </h3>
              </div>
              <p class="cav-card-subtitle">Tell us about your event type and timing</p>
              <div class="cav-grid cols-2">
                <div class="cav-field">
                  <label for="cv_type" class="required">Type of function</label>
                  <select id="cv_type" class="cav-select placeholder" aria-label="Type of function" required>
                    <option value="" disabled selected>Please Select</option>
                    <option value="wedding">Wedding</option>
                    <option value="reception">Reception</option>
                    <option value="wedrecept">Wedding & Reception</option>
                    <option value="engagement">Engagement</option>
                    <option value="bar">Bar / Bat Mitzwah</option>
                    <option value="birthday">Birthday / Anniversary</option>
                    <option value="dinner">Dinner & Dance</option>
                    <option value="mehendi">Mehendi/Sanggeet</option>
                    <option value="corporate">Corporate Events</option>
                    <option value="civil">Civil Ceremony</option>
                  </select>
                </div>
                <div class="cav-field">
                  <label for="cv_guests" class="required">No. of Guests</label>
                  <select id="cv_guests" class="cav-select" required>
                    <option value="" disabled>Please Select</option>
                    <option value=">100">Less Than 100</option>
                    <option value="100-150">100-150</option>
                    <option value="150-200" selected>150-200</option>
                    <option value="200-250">200-250</option>
                    <option value="250-300">250-300</option>
                    <option value="300-350">300-350</option>
                    <option value="350-400">350-400</option>
                    <option value="400+">400+</option>
                  </select>
                </div>
                <div class="cav-field">
                  <label for="cv_day" class="required">Day of the Week</label>
                  <select id="cv_day" class="cav-select placeholder" aria-label="Day of the Week" required>
                    <option value="" disabled selected>Please Select</option>
                    <option value="weekdays">Mon - Thurs</option>
                    <option value="weekends">Fri - Sun</option>
                  </select>
                </div>
                <div class="cav-field">
                  <label for="cv_month" class="required">Month of the Year</label>
                  <select id="cv_month" class="cav-select placeholder" aria-label="Month of the Year" required>
                    <option value="" disabled selected>Please Select</option>
                    <option value="jan">January</option>
                    <option value="feb">February</option>
                    <option value="march">March</option>
                    <option value="april">April</option>
                    <option value="may">May</option>
                    <option value="june">June</option>
                    <option value="july">July</option>
                    <option value="aug">August</option>
                    <option value="sept">September</option>
                    <option value="oct">October</option>
                    <option value="nov">November</option>
                    <option value="dec">December</option>
                  </select>
                </div>
              </div>
              <div class="cav-field" style="margin-top:20px">
                <label for="cv_hours" class="required">Duration</label>
                <select id="cv_hours" class="cav-select placeholder" required>
                  <option value="" disabled selected>Please Select</option>
                  <option value="5">Friday to Saturday Day 10am - 3pm</option>
                  <option value="8">Friday to Saturday Evening 6pm - 2am</option>
                  <option value="8">Friday to Saturday All Day 10am - 2am</option>
                  <option value="8">Sunday to Thursday Day 10am - 3pm</option>
                  <option value="8">Sunday to Thursday Evening 6pm - Midnight</option>
                  <option value="8">Sunday to Thursday All Day 10am - Midnight</option>
                </select>
              </div>
              <div class="cav-card-footer">
                <button class="cav-nav-btn primary" onclick="window.CavendishCalculator.nextCard(1)">Next</button>
              </div>
            </div>

            <!-- Card 2: Food & Beverage -->
            <div class="cav-card hidden" id="card_2">
              <div class="cav-card-header">
                <h3 class="cav-card-title">
                  <span class="cav-card-badge">2</span>
                  Food & Beverage
                </h3>
                <button class="cav-skip-btn" onclick="window.CavendishCalculator.skipCard(2)">Skip</button>
              </div>
              <p class="cav-card-subtitle">Choose your catering preferences</p>
              <div class="cav-grid cols-2">
                <div class="cav-field">
                  <label for="cv_cuisine">Type of Cuisine</label>
                  <select id="cv_cuisine" class="cav-select placeholder">
                    <option value="" disabled selected>Please Select</option>
                    <option value="own">Bring your own caterer</option>
                    <option value="gujarati">Gujarati</option>
                    <option value="punjabi">Punjabi</option>
                    <option value="pakistani">Pakistani</option>
                    <option value="afghani">Afghani</option>
                    <option value="arabic">Arabic Middle Eastern</option>
                    <option value="kosher">Kosher</option>
                    <option value="european">European</option>
                    <option value="british">British</option>
                    <option value="african">African Caribbean</option>
                    <option value="nigerian">Nigerian</option>
                    <option value="somali">Somali Cuisine</option>
                    <option value="turkish">Turkish</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div class="cav-field">
                  <label for="cv_foodservice">Food Service</label>
                  <select id="cv_foodservice" class="cav-select placeholder">
                    <option value="" disabled selected>Please Select</option>
                    <option value="own">Your Own Caterer</option>
                    <option value="buffet">Buffet</option>
                    <option value="service">Table Service</option>
                  </select>
                </div>
                <div class="cav-field">
                  <label for="cv_bar">Bar Service</label>
                  <select id="cv_bar" class="cav-select placeholder">
                    <option value="" disabled selected>Please Select</option>
                    <option value="own">Bring Your Own Drinks</option>
                    <option value="venue">Venue Bar</option>
                    <option value="open">Open Bar</option>
                    <option value="none">No Bar</option>
                  </select>
                </div>
                <div class="cav-field">
                  <label for="cv_welcome">Welcome drinks</label>
                  <select id="cv_welcome" class="cav-select placeholder">
                    <option value="" disabled selected>Please Select</option>
                    <option value="alcoholic">Alcoholic (cocktails)</option>
                    <option value="non-alcoholic">Non-Alcoholic (mocktails & juices)</option>
                    <option value="juices">Juices only</option>
                    <option value="none">No Welcome Drinks</option>
                  </select>
                </div>
              </div>
              <div class="cav-card-footer">
                <button class="cav-nav-btn secondary" onclick="window.CavendishCalculator.prevCard(2)">Back</button>
                <button class="cav-nav-btn primary" onclick="window.CavendishCalculator.nextCard(2)">Next</button>
              </div>
            </div>

            <!-- Card 3: Photography & Videography -->
            <div class="cav-card hidden" id="card_3">
              <div class="cav-card-header">
                <h3 class="cav-card-title">
                  <span class="cav-card-badge">3</span>
                  Photography & Videography
                </h3>
                <button class="cav-skip-btn" onclick="window.CavendishCalculator.skipCard(3)">Skip</button>
              </div>
              <p class="cav-card-subtitle">Capture your special moments</p>
              <div class="cav-grid cols-2">
                <div class="cav-field">
                  <label for="cv_photog">Photographer</label>
                  <select id="cv_photog" class="cav-select placeholder">
                    <option value="" disabled selected>Please Select</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div class="cav-field">
                  <label for="cv_video">Videographer</label>
                  <select id="cv_video" class="cav-select placeholder">
                    <option value="" disabled selected>Please Select</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>
              <div class="cav-card-footer">
                <button class="cav-nav-btn secondary" onclick="window.CavendishCalculator.prevCard(3)">Back</button>
                <button class="cav-nav-btn primary" onclick="window.CavendishCalculator.nextCard(3)">Next</button>
              </div>
            </div>

            <!-- Card 4: Transport -->
            <div class="cav-card hidden" id="card_4">
              <div class="cav-card-header">
                <h3 class="cav-card-title">
                  <span class="cav-card-badge">4</span>
                  Transport
                </h3>
                <button class="cav-skip-btn" onclick="window.CavendishCalculator.skipCard(4)">Skip</button>
              </div>
              <p class="cav-card-subtitle">Choose your transportation option</p>
              <div class="cav-field">
                <label for="cv_transport">Transport Type</label>
                <select id="cv_transport" class="cav-select placeholder">
                  <option value="" disabled selected>Please Select</option>
                  <option value="none">No Transport</option>
                  <option value="executive">Executive Saloon</option>
                  <option value="limo">Stretch Limo</option>
                  <option value="hummer">Stretch Hummer</option>
                  <option value="bentley">Bentley / Rolls Royce</option>
                </select>
              </div>
              <div class="cav-card-footer">
                <button class="cav-nav-btn secondary" onclick="window.CavendishCalculator.prevCard(4)">Back</button>
                <button class="cav-nav-btn primary" onclick="window.CavendishCalculator.nextCard(4)">Next</button>
              </div>
            </div>

            <!-- Card 5: Entertainment -->
            <div class="cav-card hidden" id="card_5">
              <div class="cav-card-header">
                <h3 class="cav-card-title">
                  <span class="cav-card-badge">5</span>
                  Entertainment
                </h3>
                <button class="cav-skip-btn" onclick="window.CavendishCalculator.skipCard(5)">Skip</button>
              </div>
              <p class="cav-card-subtitle">Entertainment Options (Tick as many as you like)</p>
              <div class="cav-checkboxes" id="cv_entertainment"></div>
              <div class="cav-card-footer">
                <button class="cav-nav-btn secondary" onclick="window.CavendishCalculator.prevCard(5)">Back</button>
                <button class="cav-nav-btn primary" onclick="window.CavendishCalculator.nextCard(5)">Next</button>
              </div>
            </div>

            <!-- Card 6: Decoration -->
            <div class="cav-card hidden" id="card_6">
              <div class="cav-card-header">
                <h3 class="cav-card-title">
                  <span class="cav-card-badge">6</span>
                  Decoration
                </h3>
                <button class="cav-skip-btn" onclick="window.CavendishCalculator.skipCard(6)">Skip</button>
              </div>
              <p class="cav-card-subtitle">Decoration options (Tick as many as you like)s</p>
              <div class="cav-checkboxes" id="cv_decoration"></div>
              <div class="cav-card-footer">
                <button class="cav-nav-btn secondary" onclick="window.CavendishCalculator.prevCard(6)">Back</button>
                <button class="cav-nav-btn primary" onclick="window.CavendishCalculator.nextCard(6)">Next</button>
              </div>
            </div>

            <!-- Card 7: Additional Services & Contact -->
            <div class="cav-card hidden" id="card_7">
              <div class="cav-card-header">
                <h3 class="cav-card-title">
                  <span class="cav-card-badge">7</span>
                  Additional Services
                </h3>
                <button class="cav-skip-btn" onclick="window.CavendishCalculator.skipCard(7)">Skip</button>
              </div>
              <p class="cav-card-subtitle">Additional services (Tick as many as you like)</p>
              <div class="cav-checkboxes" id="cv_additional"></div>

              <div style="margin-top: 32px; padding-top: 24px; border-top: 2px solid #e2e8f0;">
                <h4 style="margin: 0 0 16px 0; color: #55713A; font-size: 18px; font-weight: 600;">Contact Info</h4>
                <div class="cav-grid cols-3">
                  <div class="cav-field">
                    <label for="cv_fname" class="required" >First Name</label>
                    <input id="cv_fname" class="cav-input" placeholder="First Name" />
                  </div>
                  <div class="cav-field">
                    <label for="cv_lname">Last Name</label>
                    <input id="cv_lname" class="cav-input" placeholder="Last Name" />
                  </div>
                  <div class="cav-field">
                    <label for="cv_email"class="required">Email</label>
                    <input id="cv_email" class="cav-input" placeholder="Email Address" />
                  </div>
                   <div class="cav-field">
                                <label for="cv_phone" class="required" >Phone Number</label>
                                <input id="cv_phone" class="cav-input"  placeholder="Phone No" />
                            </div>
                            <div class="cav-field">
                                <label for="cv_code" class="required" >Post Code</label>
                                <input id="cv_code" class="cav-input" placeholder="Post Code" />
                            </div>
                </div>
                <div class="cav-checkboxes" style="margin-top: 20px; grid-template-columns: 1fr;">
                  <label style="white-space: nowrap;">
                    <input type="checkbox" id="cv_promo" />
                    <span>I agree to receive promotional emails, newsletters, and other marketing communications.</span>
                  </label>
                </div>
              </div>
              <div class="cav-card-footer">
                <button class="cav-nav-btn secondary" onclick="window.CavendishCalculator.prevCard(7)">Back</button>
                <button class="cav-nav-btn primary" onclick="window.CavendishCalculator.showSummary()">View Estimate</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Widget implementation
  const Widget = {
    config: JSON.parse(JSON.stringify(DEFAULT_CONFIG)),
    container: null,
    targetId: null,
    currency: '£',
    mounted: false,
    currentCard: 1,
    totalCards: 7,
    init(opts = {}) {
      if (this.mounted) return;
      this.targetId = opts.targetId || 'cavendish-calculator';
      this.currency = opts.currency || DEFAULT_CONFIG.currency;
      if (opts.prices)
        this.config.prices = Object.assign(this.config.prices, opts.prices);

      const target = document.getElementById(this.targetId);
      if (!target) {
        console.warn(
          'CavendishCalculator: target element not found:',
          this.targetId
        );
        return;
      }

      // inject CSS once
      if (!document.getElementById('cavendish-calc-styles')) {
        const s = document.createElement('style');
        s.id = 'cavendish-calc-styles';
        s.textContent = WIDGET_CSS;
        document.head.appendChild(s);
      }

      renderSkeleton(target, this.currency);
      this.container = target;
      this._populateCheckboxSections();
      this._bindEvents();
      this._initPlaceholders();
      this._updateProgress();
      this.recalculate();
      this.mounted = true;
    },

    destroy() {
      if (!this.mounted) return;
      const t = document.getElementById(this.targetId);
      if (t) t.innerHTML = '';
      this.mounted = false;
    },

    nextCard(cardNum) {
      // Validate required fields for card 1
      if (cardNum === 1) {
        const type = document.getElementById('cv_type').value;
        const guests = document.getElementById('cv_guests').value;
        const day = document.getElementById('cv_day').value;
        const month = document.getElementById('cv_month').value;
        const hours = document.getElementById('cv_hours').value;

        if (!type || !guests || !day || !month || !hours) {
          alert('Please fill in all required fields before continuing.');
          return;
        }
      }

      const currentCardEl = document.getElementById(`card_${cardNum}`);
      const nextCardEl = document.getElementById(`card_${cardNum + 1}`);

      if (currentCardEl && nextCardEl) {
        currentCardEl.classList.add('hidden');
        nextCardEl.classList.remove('hidden');
        this.currentCard = cardNum + 1;
        this._updateProgress();
        this._scrollToTop();
        this.recalculate();
      }
    },

    prevCard(cardNum) {
      const currentCardEl = document.getElementById(`card_${cardNum}`);
      const prevCardEl = document.getElementById(`card_${cardNum - 1}`);

      if (currentCardEl && prevCardEl) {
        currentCardEl.classList.add('hidden');
        prevCardEl.classList.remove('hidden');
        this.currentCard = cardNum - 1;
        this._updateProgress();
        this._scrollToTop();
      }
    },

    skipCard(cardNum) {
      this.nextCard(cardNum);
    },

    showSummary() {
      // Validate required contact fields
      const fname = document.getElementById('cv_fname').value.trim();
      const email = document.getElementById('cv_email').value.trim();
      const phone = document.getElementById('cv_phone').value.trim();
      const code = document.getElementById('cv_code').value.trim();

      if (!fname || !email || !phone || !code) {
        alert('Please fill in all required contact information fields (First Name, Email, Phone Number, Post Code) before viewing your estimate.');
        return;
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert('Please enter a valid email address.');
        return;
      }

      this._displayReceipt();
    },

    _generateReceiptData() {
      const guestsStr = document.getElementById('cv_guests').value;
      let guests = 0;

      // Parse guest ranges
      if (guestsStr === '>100') guests = 75;
      else if (guestsStr === '100-150') guests = 125;
      else if (guestsStr === '150-200') guests = 175;
      else if (guestsStr === '200-250') guests = 225;
      else if (guestsStr === '250-300') guests = 275;
      else if (guestsStr === '300-350') guests = 325;
      else if (guestsStr === '350-400') guests = 375;
      else if (guestsStr === '400+') guests = 400;

      const receiptData = {
        customerInfo: {
          name: `${document.getElementById('cv_fname').value} ${document.getElementById('cv_lname').value || ''}`.trim(),
          email: document.getElementById('cv_email').value,
          phone: document.getElementById('cv_phone').value,
          postcode: document.getElementById('cv_code').value,
        },
        eventDetails: {
          type: document.getElementById('cv_type').value,
          guests: guests,
          guestsRange: guestsStr,
          day: document.getElementById('cv_day').value,
          month: document.getElementById('cv_month').value,
          duration: document.getElementById('cv_hours').value,
        },
        items: [],
        subtotal: 0,
        multiplier: 1,
        total: 0,
      };

      const p = this.config.prices;
      const cuisine = document.getElementById('cv_cuisine').value;
      const hours = document.getElementById('cv_hours').value;
      const photog = document.getElementById('cv_photog').value;
      const video = document.getElementById('cv_video').value;
      const bar = document.getElementById('cv_bar').value;
      const welcome = document.getElementById('cv_welcome').value;
      const transport = document.getElementById('cv_transport').value;

      // Base food cost
      const perHead = cuisine === 'premium' ? p.perGuest.premium : p.perGuest.standard;
      if (guests > 0) {
        const foodTotal = guests * perHead;
        receiptData.items.push({
          category: 'Catering',
          name: `Food Service (${cuisine || 'Standard'})`,
          detail: `${guests} guests × ${formatCurrency(perHead, this.currency)}`,
          price: foodTotal,
        });
        receiptData.subtotal += foodTotal;
      }

      // Duration/Hours
      if (p.hours[hours]) {
        receiptData.items.push({
          category: 'Venue',
          name: 'Venue Duration Fee',
          detail: '',
          price: p.hours[hours],
        });
        receiptData.subtotal += p.hours[hours];
      }

      // Photography
      if (photog === 'yes') {
        const photoPrice = p.photographer.basic || 0;
        receiptData.items.push({
          category: 'Media',
          name: 'Photographer',
          detail: '',
          price: photoPrice,
        });
        receiptData.subtotal += photoPrice;
      }

      // Videography
      if (video === 'yes') {
        const videoPrice = p.videographer.basic || 0;
        receiptData.items.push({
          category: 'Media',
          name: 'Videographer',
          detail: '',
          price: videoPrice,
        });
        receiptData.subtotal += videoPrice;
      }

      // Bar service
      if (bar === 'open') {
        const barPrice = guests * (p.barService['open-per-head'] || 10);
        receiptData.items.push({
          category: 'Beverage',
          name: 'Open Bar Service',
          detail: `${guests} guests × ${formatCurrency(p.barService['open-per-head'] || 10, this.currency)}`,
          price: barPrice,
        });
        receiptData.subtotal += barPrice;
      }

      // Welcome drinks
      if (welcome && welcome !== 'none' && welcome !== '') {
        const drinkPrice = p.welcomeDrinksPerHead[welcome] || 0;
        if (drinkPrice > 0) {
          const welcomeTotal = guests * drinkPrice;
          receiptData.items.push({
            category: 'Beverage',
            name: `Welcome Drinks (${welcome})`,
            detail: `${guests} guests × ${formatCurrency(drinkPrice, this.currency)}`,
            price: welcomeTotal,
          });
          receiptData.subtotal += welcomeTotal;
        }
      }

      // Transport
      if (transport && transport !== 'none' && transport !== '') {
        const transportPrice = p.transport[transport] || 0;
        if (transportPrice > 0) {
          receiptData.items.push({
            category: 'Transport',
            name: `Transport (${transport})`,
            detail: '',
            price: transportPrice,
          });
          receiptData.subtotal += transportPrice;
        }
      }

      // Checkboxes - Entertainment, Decoration, Additional
      const selectedCheckboxes = $$('.cv-checkbox', document).filter(cb => cb.checked);
      selectedCheckboxes.forEach((cb) => {
        const category = cb.getAttribute('data-category');
        const itemName = cb.getAttribute('data-item');
        const price = parseFloat(cb.getAttribute('data-price')) || 0;

        const perGuestItems = ['Chair covers', 'Canapes', 'Chivari chairs', 'Sashes'];
        let itemPrice = price;
        let detail = '';

        if (price > 0 && price < 10 && perGuestItems.includes(itemName)) {
          itemPrice = guests * price;
          detail = `${guests} guests × ${formatCurrency(price, this.currency)}`;
        }

        if (itemPrice > 0) {
          receiptData.items.push({
            category: category.charAt(0).toUpperCase() + category.slice(1),
            name: itemName,
            detail: detail,
            price: itemPrice,
          });
          receiptData.subtotal += itemPrice;
        }
      });

      // Calculate multipliers
      const day = document.getElementById('cv_day').value;
      const month = document.getElementById('cv_month').value;
      let multiplier = 1;

      if (day === 'saturday') multiplier += 0.12;
      if (month === 'peak') multiplier += 0.15;

      receiptData.multiplier = multiplier;
      receiptData.total = receiptData.subtotal * multiplier;

      return receiptData;
    },

    _displayReceipt() {
      const data = this._generateReceiptData();
      const date = new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

      // Group items by category
      const groupedItems = {};
      data.items.forEach((item) => {
        if (!groupedItems[item.category]) {
          groupedItems[item.category] = [];
        }
        groupedItems[item.category].push(item);
      });

      let itemsHTML = '';
      Object.keys(groupedItems).forEach((category) => {
        let categoryTotal = 0;
        let categoryRows = '';

        groupedItems[category].forEach((item) => {
          categoryTotal += item.price;
          categoryRows += `
            <div class="cav-receipt-row">
              <div class="item-name">
                ${item.name}
                ${item.detail ? `<div class="item-detail">${item.detail}</div>` : ''}
              </div>
              <div class="item-price">${formatCurrency(item.price, this.currency)}</div>
            </div>
          `;
        });

        itemsHTML += `
          <div class="cav-receipt-section">
            <h3>${category}</h3>
            ${categoryRows}
            <div class="cav-receipt-row subtotal">
              <div class="item-name">${category} Subtotal</div>
              <div class="item-price">${formatCurrency(categoryTotal, this.currency)}</div>
            </div>
          </div>
        `;
      });

      // Get event type label
      const typeSelect = document.getElementById('cv_type');
      const typeLabel = typeSelect.options[typeSelect.selectedIndex]?.text || data.eventDetails.type;

      const receiptHTML = `
        <div class="cav-receipt-overlay" id="cav_receipt_overlay">
          <div class="cav-receipt-container">
            <button class="cav-receipt-close" onclick="window.CavendishCalculator.closeReceipt()">×</button>
            <div class="cav-receipt" id="cav_receipt_content">
              <div class="cav-receipt-header">
                <h2>EVENT COST ESTIMATE</h2>
                <p><strong>Quote Date:</strong> ${date}</p>
                <p><strong>Quote Reference:</strong> CAV-${Date.now().toString().slice(-8)}</p>
              </div>

              <div class="cav-receipt-section">
                <h3>Customer Information</h3>
                <div class="cav-receipt-row">
                  <div class="item-name">Name</div>
                  <div class="item-price">${data.customerInfo.name}</div>
                </div>
                <div class="cav-receipt-row">
                  <div class="item-name">Email</div>
                  <div class="item-price">${data.customerInfo.email}</div>
                </div>
                <div class="cav-receipt-row">
                  <div class="item-name">Phone</div>
                  <div class="item-price">${data.customerInfo.phone}</div>
                </div>
                <div class="cav-receipt-row">
                  <div class="item-name">Post Code</div>
                  <div class="item-price">${data.customerInfo.postcode}</div>
                </div>
              </div>

              <div class="cav-receipt-section">
                <h3>Event Details</h3>
                <div class="cav-receipt-row">
                  <div class="item-name">Event Type</div>
                  <div class="item-price">${typeLabel}</div>
                </div>
                <div class="cav-receipt-row">
                  <div class="item-name">Number of Guests</div>
                  <div class="item-price">${data.eventDetails.guestsRange}</div>
                </div>
                <div class="cav-receipt-row">
                  <div class="item-name">Day</div>
                  <div class="item-price">${data.eventDetails.day === 'weekdays' ? 'Mon - Thurs' : 'Fri - Sun'}</div>
                </div>
              </div>

              ${itemsHTML}

              <div class="cav-receipt-section">
                <div class="cav-receipt-row subtotal">
                  <div class="item-name">Subtotal</div>
                  <div class="item-price">${formatCurrency(data.subtotal, this.currency)}</div>
                </div>
                ${data.multiplier > 1 ? `
                  <div class="cav-receipt-row">
                    <div class="item-name">Peak Season/Weekend Adjustment (${((data.multiplier - 1) * 100).toFixed(0)}%)</div>
                    <div class="item-price">${formatCurrency(data.subtotal * (data.multiplier - 1), this.currency)}</div>
                  </div>
                ` : ''}
              </div>

              <div class="cav-receipt-total">
                <div class="cav-receipt-total-row">
                  <div>TOTAL ESTIMATE</div>
                  <div>${formatCurrency(data.total, this.currency)}</div>
                </div>
                <div class="cav-receipt-perhead">
                  Per Guest: ${data.eventDetails.guests > 0 ? formatCurrency(data.total / data.eventDetails.guests, this.currency) : '-'}
                </div>
              </div>

              <div class="cav-receipt-actions">
                <button class="cav-receipt-btn primary" onclick="window.CavendishCalculator.printReceipt()">Print Quote</button>
                <button class="cav-receipt-btn secondary" onclick="window.CavendishCalculator.closeReceipt()">Close</button>
              </div>

              <div class="cav-receipt-footer">
                <p>This is an estimate only. Final pricing may vary based on specific requirements and availability.</p>
                <p>Quote valid for 30 days from the date of issue.</p>
              </div>
            </div>
          </div>
        </div>
      `;

      // Append to body
      const existingReceipt = document.getElementById('cav_receipt_overlay');
      if (existingReceipt) {
        existingReceipt.remove();
      }

      document.body.insertAdjacentHTML('beforeend', receiptHTML);

      // Prevent body scroll when receipt is open
      document.body.style.overflow = 'hidden';
    },

    closeReceipt() {
      const overlay = document.getElementById('cav_receipt_overlay');
      if (overlay) {
        overlay.remove();
      }
      document.body.style.overflow = '';
    },

    printReceipt() {
      // Create a print-friendly version
      const receiptContent = document.getElementById('cav_receipt_content');
      if (!receiptContent) return;

      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Event Cost Estimate</title>
          <style>
            body {
              font-family: 'Times New Roman', Times, serif;
              padding: 40px;
              color: #2d3748;
            }
            h2 { color: #55713A; margin-bottom: 10px; }
            h3 { color: #55713A; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-top: 30px; }
            .cav-receipt-row {
              display: flex;
              justify-content: space-between;
              padding: 10px 0;
              border-bottom: 1px solid #f7fafc;
            }
            .cav-receipt-row.subtotal {
              font-weight: 600;
              border-top: 2px solid #e2e8f0;
              margin-top: 10px;
              padding-top: 15px;
            }
            .item-detail { font-size: 13px; color: #718096; margin-top: 5px; }
            .cav-receipt-total {
              background: #55713A;
              color: white;
              padding: 20px;
              margin-top: 30px;
              border-radius: 8px;
            }
            .cav-receipt-total-row {
              display: flex;
              justify-content: space-between;
              font-size: 24px;
              font-weight: 700;
            }
            .cav-receipt-perhead {
              text-align: right;
              margin-top: 10px;
              font-size: 14px;
            }
            .cav-receipt-footer {
              margin-top: 30px;
              padding-top: 20px;
              border-top: 2px solid #e2e8f0;
              font-size: 13px;
              color: #718096;
            }
            .cav-receipt-actions { display: none; }
            @media print {
              body { padding: 20px; }
              .cav-receipt-actions { display: none !important; }
            }
          </style>
        </head>
        <body>
          ${receiptContent.innerHTML}
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();

      setTimeout(() => {
        printWindow.print();
      }, 250);
    },

    _updateProgress() {
      const progressBar = document.getElementById('cv_progress');
      const progressText = document.getElementById('cv_progress_text');

      if (progressBar && progressText) {
        const percentage = (this.currentCard / this.totalCards) * 100;
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `Step ${this.currentCard} of ${this.totalCards}`;
      }
    },

    _scrollToTop() {
      const calcContainer = $('.cavendish-calc');
      if (calcContainer) {
        calcContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },

    _populateCheckboxSections() {
      // Entertainment
      this._populateCheckboxes(
        'cv_entertainment',
        this.config.prices.entertainment,
        'entertainment'
      );
      // Decoration
      this._populateCheckboxes(
        'cv_decoration',
        this.config.prices.decoration,
        'decoration'
      );
      // Additional
      this._populateCheckboxes(
        'cv_additional',
        this.config.prices.additional,
        'additional'
      );
    },

    _populateCheckboxes(elementId, items, category) {
      const container = document.getElementById(elementId);
      if (!container) return;

      container.innerHTML = '';
      Object.keys(items).forEach((key) => {
        const id = `${category}_${key
          .replace(/\s+/g, '_')
          .replace(/\//g, '_')}`;
        const price = items[key];
        const label = document.createElement('label');

        label.innerHTML = `<input type="checkbox" class="cv-checkbox" data-category="${category}" data-item="${key}" data-price="${price}" id="${id}" /><span>${key}</span>`;
        container.appendChild(label);
      });
    },

    _initPlaceholders() {
      // Initialize placeholder class for all selects based on their current value
      const selects = $$('.cav-select', document);
      selects.forEach((select) => {
        if (select.value === '' || select.value === 'select') {
          select.classList.add('placeholder');
        } else {
          select.classList.remove('placeholder');
        }
      });
    },

    _bindEvents() {
      const ids = [
        'cv_type',
        'cv_day',
        'cv_month',
        'cv_hours',
        'cv_guests',
        'cv_cuisine',
        'cv_foodservice',
        'cv_bar',
        'cv_welcome',
        'cv_photog',
        'cv_video',
        'cv_transport',
      ];
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener('change', (e) => {
            // Remove placeholder class when an option is selected
            if (e.target.value !== '') {
              e.target.classList.remove('placeholder');
            } else {
              e.target.classList.add('placeholder');
            }
            this.recalculate();
          });
        }
      });

      // All checkboxes
      const checkboxes = $$('.cv-checkbox', document);
      checkboxes.forEach((cb) =>
        cb.addEventListener('change', () => this.recalculate())
      );
    },

    recalculate() {
      // gather selections
      const guestsStr = document.getElementById('cv_guests').value;
      let guests = 0;

      // Parse guest ranges
      if (guestsStr === '>100') guests = 75;
      else if (guestsStr === '100-150') guests = 125;
      else if (guestsStr === '150-200') guests = 175;
      else if (guestsStr === '200-250') guests = 225;
      else if (guestsStr === '250-300') guests = 275;
      else if (guestsStr === '300-350') guests = 325;
      else if (guestsStr === '350-400') guests = 375;
      else if (guestsStr === '400+') guests = 400;

      const cuisine = document.getElementById('cv_cuisine').value;
      const hours = document.getElementById('cv_hours').value;
      const photog = document.getElementById('cv_photog').value;
      const video = document.getElementById('cv_video').value;
      const bar = document.getElementById('cv_bar').value;
      const welcome = document.getElementById('cv_welcome').value;
      const transport = document.getElementById('cv_transport').value;

      const p = this.config.prices;

      // base food cost per head depending on cuisine
      const perHead =
        cuisine === 'premium' ? p.perGuest.premium : p.perGuest.standard;

      // guests * perHead
      let total = guests * perHead;

      // hours (flat add depending on choice)
      if (p.hours[hours]) total += p.hours[hours];

      // photographer / videographer
      total += p.photographer[photog] || 0;
      total += p.videographer[video] || 0;

      // bar service
      if (bar === 'open-per-head')
        total += guests * (p.barService['open-per-head'] || 0);

      // welcome drinks per head
      total += guests * (p.welcomeDrinksPerHead[welcome] || 0);

      // transport
      total += p.transport[transport] || 0;

      // All checkboxes (entertainment, decoration, additional)
      const selectedCheckboxes = $$('.cv-checkbox', document).filter(
        (cb) => cb.checked
      );

      selectedCheckboxes.forEach((cb) => {
        const itemName = cb.getAttribute('data-item');
        const price = parseFloat(cb.getAttribute('data-price')) || 0;

        // Items that are per guest (price < 10)
        const perGuestItems = [
          'Chair covers',
          'Canapes',
          'Chivari chairs',
          'Sashes',
        ];

        if (price > 0 && price < 10 && perGuestItems.includes(itemName)) {
          total += guests * price;
        } else {
          total += price;
        }
      });

      // season/day multipliers
      const day = document.getElementById('cv_day').value;
      const month = document.getElementById('cv_month').value;

      let multiplier = 1;
      if (day === 'saturday') multiplier += 0.12;
      if (month === 'peak') multiplier += 0.15;

      total = Math.max(0, total * multiplier);

      // update UI (only if elements exist)
      const totalEl = document.getElementById('cv_total_amount');
      const perHeadEl = document.getElementById('cv_per_head');
      if (totalEl) {
        totalEl.textContent = formatCurrency(total, this.currency);
      }
      if (perHeadEl) {
        perHeadEl.textContent =
          guests > 0 ? formatCurrency(total / guests, this.currency) : '-';
      }
    },
  };

  // Expose global
  window.CavendishCalculator = {
    init: (opts) => Widget.init(opts),
    destroy: () => Widget.destroy(),
    recalc: () => Widget.recalculate(),
    nextCard: (cardNum) => Widget.nextCard(cardNum),
    prevCard: (cardNum) => Widget.prevCard(cardNum),
    skipCard: (cardNum) => Widget.skipCard(cardNum),
    showSummary: () => Widget.showSummary(),
    closeReceipt: () => Widget.closeReceipt(),
    printReceipt: () => Widget.printReceipt(),
  };
})(window, document);

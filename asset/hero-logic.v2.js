// ============================================================================
// EngineFinders Canonical Hero Logic & Universal VRM Lookup Module
// File: asset/hero-logic.js
// Single source of truth for: VRM registration lookup (primary + sticky bar),
// the legacy Make/Series/Year/Part quote cascade, and the hero reveal animation.
// Defensive throughout: every DOM lookup is null-checked so this script is
// safe to load on any page regardless of which of these elements exist there.
// ============================================================================

(function () {
  'use strict';

  // --------------------------------------------------------------------
  // 1. DYNAMIC BASE PATH RESOLVER
  // --------------------------------------------------------------------
  function getBasePath() {
    // Match both hero-logic.js and hero-logic.v2.js.  Car-parts pages load
    // the v2 module from two directories up, so missing the .v2 filename
    // caused the redirect to resolve under /asset/car-parts/.
    var scriptEl = document.querySelector('script[src*="hero-logic"]');
    if (scriptEl) {
      var src = scriptEl.getAttribute('src') || '';
      if (src.indexOf('../../') === 0) return '../../';
      if (src.indexOf('../') === 0) return '../';
      if (src.indexOf('./') === 0) return './';
      if (src.indexOf('/') === 0) return '/';
    }
    return '';
  }

  // --------------------------------------------------------------------
  // 2. PRELOADER & AJAX-SAFE SCROLL ANIMATION ENGINE
  // --------------------------------------------------------------------
  function handleScrollAnimation() {
    var triggerPoint = window.innerHeight * 0.85;
    document.querySelectorAll('.animated-box-left, .animated-box-right').forEach(function (box) {
      if (box.getBoundingClientRect().top < triggerPoint) {
        box.classList.add('animated-box-visible');
      }
    });
  }

  window.addEventListener('scroll', handleScrollAnimation, { passive: true });
  window.addEventListener('resize', handleScrollAnimation, { passive: true });
  window.addEventListener('load', handleScrollAnimation);
  document.addEventListener('DOMContentLoaded', handleScrollAnimation);

  // Staggered polling to catch post-loader / post-AJAX DOM visibility.
  [50, 150, 300, 600, 1000, 1500, 2000, 3000].forEach(function (delay) {
    setTimeout(handleScrollAnimation, delay);
  });

  if (typeof IntersectionObserver !== 'undefined') {
    var animObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) entry.target.classList.add('animated-box-visible');
        });
      },
      { rootMargin: '0px 0px -15% 0px', threshold: 0 }
    );
    document.querySelectorAll('.animated-box-left, .animated-box-right').forEach(function (box) {
      animObserver.observe(box);
    });
  }

  // Dynamic hero injections (e.g. fetch('/hero') / fetch('/quick-bar')) can add
  // new .animated-box-* elements after load — keep watching for them.
  if (typeof MutationObserver !== 'undefined') {
    var domObserver = new MutationObserver(function () { handleScrollAnimation(); });
    if (document.body) domObserver.observe(document.body, { childList: true, subtree: true });
  }

  // --------------------------------------------------------------------
  // 3. UNIVERSAL VRM LOOKUP HANDLER (primary + sticky/secondary bar)
  // --------------------------------------------------------------------
  var vrmLookupInFlight = false;

  function handleVrmLookup(inputId, triggerEl) {
    if (vrmLookupInFlight) return;

    var inputElement = document.getElementById(inputId);
    var rawVal = inputElement ? inputElement.value : '';
    var vrm = (rawVal || '').trim().toUpperCase();

    if (!vrm) {
      if (typeof Swal !== 'undefined') {
        Swal.fire({ icon: 'error', title: 'Missing REG', text: 'Please enter a vehicle registration number.' });
      } else {
        alert('Please enter a vehicle registration number.');
      }
      return;
    }

    vrmLookupInFlight = true;
    if (triggerEl) triggerEl.disabled = true;

    var apiUrl = 'https://api.checkcardetails.co.uk/vehicledata/vehicleregistration?apikey=157be19933d191db7628a7a7afa10bc9&vrm=' + encodeURIComponent(vrm);

    fetch(apiUrl)
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (response.ok) return data;
          throw new Error(data.message || ('HTTP error! Status: ' + response.status));
        });
      })
      .then(function (result) {
        var model = result.model || '';
        var make = result.make || '';
        var year = result.yearOfManufacture || '';
        var engineCapacity = result.engineCapacity || '';
        var fuelType = result.fuelType || '';

        var redirectUrl = '/form/form?vrm=' + encodeURIComponent(vrm) +
          '&year=' + encodeURIComponent(year) +
          '&brand=' + encodeURIComponent(make) +
          '&series=' + encodeURIComponent(model) +
          '&engineCapacity=' + encodeURIComponent(engineCapacity) +
          '&fuelType=' + encodeURIComponent(fuelType);
        window.location.href = redirectUrl;
      })
      .catch(function (error) {
        console.error('VRM Lookup Error:', error);
        if (typeof Swal !== 'undefined') {
          Swal.fire({ icon: 'error', title: 'Invalid REG Number', text: (error && error.message) || 'Please enter a valid UK registration number.' });
        } else {
          alert((error && error.message) || 'Please enter a valid UK registration number.');
        }
      })
      .finally(function () {
        vrmLookupInFlight = false;
        if (triggerEl) triggerEl.disabled = false;
      });
  }

  function initVrmListeners() {
    var btnPrimary = document.getElementById('fetch-button');
    var inputPrimary = document.getElementById('vehicle-input');
    if (btnPrimary) {
      btnPrimary.addEventListener('click', function (e) {
        e.preventDefault();
        handleVrmLookup('vehicle-input', btnPrimary);
      });
    }
    if (inputPrimary) {
      inputPrimary.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleVrmLookup('vehicle-input', btnPrimary);
        }
      });
      // Placeholder clears on focus, restores on blur (matches existing hero markup behaviour).
      var ph = inputPrimary.getAttribute('placeholder');
      if (ph) {
        inputPrimary.addEventListener('focus', function () { inputPrimary.placeholder = ''; });
        inputPrimary.addEventListener('blur', function () { inputPrimary.placeholder = ph; });
      }
    }

    var btnSecondary = document.getElementById('fetch-button1');
    var inputSecondary = document.getElementById('vehicle-input1');
    if (btnSecondary) {
      btnSecondary.addEventListener('click', function (e) {
        e.preventDefault();
        handleVrmLookup('vehicle-input1', btnSecondary);
      });
    }
    if (inputSecondary) {
      inputSecondary.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleVrmLookup('vehicle-input1', btnSecondary);
        }
      });
    }

    var btnTertiary = document.getElementById('fetch-button2');
    var inputTertiary = document.getElementById('vehicle-input2');
    if (btnTertiary) {
      btnTertiary.addEventListener('click', function (e) {
        e.preventDefault();
        handleVrmLookup('vehicle-input2', btnTertiary);
      });
    }
    if (inputTertiary) {
      inputTertiary.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleVrmLookup('vehicle-input2', btnTertiary);
        }
      });
    }

    // Hero v2 search box (3-tab "Enter Your Vehicle Registration" card).
    var btnHero2 = document.getElementById('fetch-button-hero2');
    var inputHero2 = document.getElementById('vehicle-input-hero2');
    if (btnHero2) {
      btnHero2.addEventListener('click', function (e) {
        e.preventDefault();
        handleVrmLookup('vehicle-input-hero2', btnHero2);
      });
    }
    if (inputHero2) {
      inputHero2.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleVrmLookup('vehicle-input-hero2', btnHero2);
        }
      });
    }
  }

  // Some legacy car-parts templates include historical click handlers or
  // submit-capable buttons. Intercept their quote actions before those
  // handlers run so every registration lookup uses the canonical root form
  // URL and keeps the complete vehicle response.
  function initCanonicalVrmCapture() {
    var controls = {
      'fetch-button': 'vehicle-input',
      'fetch-button1': 'vehicle-input1',
      'fetch-button2': 'vehicle-input2',
      'fetch-button-hero2': 'vehicle-input-hero2'
    };

    document.addEventListener('click', function (event) {
      var target = event.target && event.target.closest
        ? event.target.closest('#fetch-button, #fetch-button1, #fetch-button2, #fetch-button-hero2')
        : null;
      if (!target || !controls[target.id]) return;

      event.preventDefault();
      event.stopImmediatePropagation();
      handleVrmLookup(controls[target.id], target);
    }, true);
  }

  // --------------------------------------------------------------------
  // 4. LEGACY MAKE / SERIES / YEAR / PART QUOTE CASCADE
  //    (still live on car-parts pages that predate the .ef-manual-search
  //    component; the new component handles its own make/model/year data
  //    independently via manual-search.js and never touches these IDs.)
  // --------------------------------------------------------------------
  var fixedYears = [
    2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016,
    2015, 2014, 2013, 2012, 2011, 2010, 2009, 2008, 2007, 2006,
    2005, 2004, 2003, 2002, 2001, 2000, 1999, 1998, 1997, 1996,
    1995, 1994, 1992, 1991, 1990
  ];

  var carParts = [
    'Gearboxes', 'Cylinder Head', 'Engine', 'Starter Motor', 'Turbo', 'Water Pump',
    'Flywheel (Automatic)', 'Flywheel (Manual)', 'Supercharger', 'Petrol Injector',
    'Aircon Compressor', 'Diesel Injector', 'Alternator', 'EGR Valve', 'Crankshaft Pulley',
    'High Pressure Fuel Pump', 'DPF Filter', 'Diesel Injector Pump', 'Transfer Box Manual',
    'Exhaust Manifold', 'Transfer Box Auto', 'Inlet Manifold', 'Catalytic Converter', 'Power Steering Pump'
  ];

  var carSeries = {
    AlfaRomeo: ['Alfa Romeo 145 Diesel', 'Alfa Romeo 145 Petrol', 'Alfa Romeo 146 Diesel', 'Alfa Romeo 146 Petrol', 'Alfa Romeo 147 Diesel', 'Alfa Romeo 147 Petrol', 'Alfa Romeo 156 Diesel', 'Alfa Romeo 156 Petrol', 'Alfa Romeo 159 Diesel', 'Alfa Romeo 159 Petrol', 'Alfa Romeo 166 Diesel', 'Alfa Romeo 166 Petrol', 'Alfa Romeo 4C Petrol', 'Alfa Romeo 8C Petrol', 'Alfa Romeo Brera Diesel', 'Alfa Romeo Brera Petrol', 'Alfa Romeo Giulia Diesel', 'Alfa Romeo Giulia Petrol', 'Alfa Romeo Giulietta Diesel', 'Alfa Romeo Giulietta Petrol', 'Alfa Romeo GT Diesel', 'Alfa Romeo GT Petrol', 'Alfa Romeo GTV Petrol', 'Alfa Romeo MiTo Diesel', 'Alfa Romeo MiTo Petrol', 'Alfa Romeo Spider Diesel', 'Alfa Romeo Spider Petrol', 'Alfa Romeo Stelvio Diesel', 'Alfa Romeo Stelvio Petrol'],
    AstonMartin: ['Aston Martin DB11 Petrol', 'Aston Martin DB7 Petrol', 'Aston Martin DB9 Petrol', 'Aston Martin DBS Petrol', 'Aston Martin DBX Petrol', 'Aston Martin Rapide Petrol', 'Aston Martin Vanquish Petrol', 'Aston Martin Vantage Petrol'],
    Audi: ['Audi A1 Diesel', 'Audi A1 Petrol', 'Audi A2 Diesel', 'Audi A2 Petrol', 'Audi A3 Diesel', 'Audi A3 Petrol', 'Audi A4 Allroad Diesel', 'Audi A4 Allroad Petrol', 'Audi A4 Diesel', 'Audi A4 Petrol', 'Audi A5 Diesel', 'Audi A5 Petrol', 'Audi A6 Allroad Diesel', 'Audi A6 Allroad Petrol', 'Audi A6 Diesel', 'Audi A6 Petrol', 'Audi A7 Diesel', 'Audi A7 Petrol', 'Audi A8 Diesel', 'Audi A8 Petrol', 'Audi Q2 Diesel', 'Audi Q2 Petrol', 'Audi Q3 Diesel', 'Audi Q3 Petrol', 'Audi Q5 Diesel', 'Audi Q5 Petrol', 'Audi Q7 Diesel', 'Audi Q7 Petrol', 'Audi Q8 Diesel', 'Audi Q8 Petrol', 'Audi R8 Petrol', 'Audi RS3 Petrol', 'Audi RS4 Petrol', 'Audi RS5 Petrol', 'Audi RS6 Petrol', 'Audi RS7 Petrol', 'Audi TT Diesel', 'Audi TT Petrol', 'Audi TT RS Petrol', 'Audi TTS Petrol'],
    Bentley: ['Bentley Arnage Petrol', 'Bentley Azure Petrol', 'Bentley Bentayga Diesel', 'Bentley Bentayga Petrol', 'Bentley Brooklands Petrol', 'Bentley Continental Flying Spur Petrol', 'Bentley Continental GT Petrol', 'Bentley Continental GTC Petrol', 'Bentley Continental Petrol', 'Bentley Flying Spur Petrol', 'Bentley Mulsanne Petrol'],
    BMW: ['BMW 1 Series Diesel', 'BMW 1 Series Petrol', 'BMW 2 Series Active Tourer Diesel', 'BMW 2 Series Active Tourer Petrol', 'BMW 2 Series Gran Tourer Diesel', 'BMW 2 Series Gran Tourer Petrol', 'BMW 2 Series Petrol', 'BMW 3 Series Compact Diesel', 'BMW 3 Series Compact Petrol', 'BMW 3 Series Diesel', 'BMW 3 Series Gran Turismo Diesel', 'BMW 3 Series Gran Turismo Petrol', 'BMW 3 Series Petrol', 'BMW 4 Series Gran Coupe Diesel', 'BMW 4 Series Gran Coupe Petrol', 'BMW 4 Series Petrol', 'BMW 5 Series Diesel', 'BMW 5 Series Gran Turismo Diesel', 'BMW 5 Series Gran Turismo Petrol', 'BMW 5 Series Petrol', 'BMW 6 Series Gran Coupe Diesel', 'BMW 6 Series Gran Coupe Petrol', 'BMW 6 Series Gran Turismo Diesel', 'BMW 6 Series Gran Turismo Petrol', 'BMW 6 Series Petrol', 'BMW 7 Series Diesel', 'BMW 7 Series Petrol', 'BMW 8 Series Diesel', 'BMW 8 Series Petrol', 'BMW M2 Petrol', 'BMW M3 Petrol', 'BMW M4 Petrol', 'BMW M5 Petrol', 'BMW M6 Petrol', 'BMW M8 Petrol', 'BMW X1 Diesel', 'BMW X1 Petrol', 'BMW X2 Diesel', 'BMW X2 Petrol', 'BMW X3 Diesel', 'BMW X3 Petrol', 'BMW X4 Diesel', 'BMW X4 Petrol', 'BMW X5 Diesel', 'BMW X5 Petrol', 'BMW X6 Diesel', 'BMW X6 Petrol', 'BMW X7 Diesel', 'BMW X7 Petrol', 'BMW Z3 Petrol', 'BMW Z4 Petrol'],
    Cadillac: ['Cadillac BLS Diesel', 'Cadillac BLS Petrol', 'Cadillac CTS Petrol', 'Cadillac Escalade Petrol', 'Cadillac SRX Petrol', 'Cadillac STS Petrol', 'Cadillac XLR Petrol'],
    Chevrolet: ['Chevrolet Aveo Diesel', 'Chevrolet Aveo Petrol', 'Chevrolet Captiva Diesel', 'Chevrolet Captiva Petrol', 'Chevrolet Cruze Diesel', 'Chevrolet Cruze Petrol', 'Chevrolet Epica Diesel', 'Chevrolet Epica Petrol', 'Chevrolet Kalos Petrol', 'Chevrolet Lacetti Diesel', 'Chevrolet Lacetti Petrol', 'Chevrolet Matiz Petrol', 'Chevrolet Orlando Diesel', 'Chevrolet Orlando Petrol', 'Chevrolet Spark Petrol', 'Chevrolet Trax Diesel', 'Chevrolet Trax Petrol'],
    Chrysler: ['Chrysler 300C Diesel', 'Chrysler 300C Petrol', 'Chrysler Crossfire Petrol', 'Chrysler Delta Diesel', 'Chrysler Delta Petrol', 'Chrysler Grand Voyager Diesel', 'Chrysler Grand Voyager Petrol', 'Chrysler PT Cruiser Diesel', 'Chrysler PT Cruiser Petrol', 'Chrysler Sebring Diesel', 'Chrysler Sebring Petrol', 'Chrysler Voyager Diesel', 'Chrysler Voyager Petrol', 'Chrysler Ypsilon Petrol'],
    Citreon: ['Citroen Berlingo Diesel', 'Citroen Berlingo Petrol', 'Citroen C1 Petrol', 'Citroen C2 Diesel', 'Citroen C2 Petrol', 'Citroen C3 Aircross Diesel', 'Citroen C3 Aircross Petrol', 'Citroen C3 Diesel', 'Citroen C3 Picasso Diesel', 'Citroen C3 Picasso Petrol', 'Citroen C4 Cactus Diesel', 'Citroen C4 Cactus Petrol', 'Citroen C4 Diesel', 'Citroen C4 Grand Picasso Diesel', 'Citroen C4 Grand Picasso Petrol', 'Citroen C4 Picasso Diesel', 'Citroen C4 Picasso Petrol', 'Citroen C5 Aircross Diesel', 'Citroen C5 Aircross Petrol', 'Citroen C5 Diesel', 'Citroen C5 Petrol', 'Citroen C6 Diesel', 'Citroen C8 Diesel', 'Citroen C-Crosser Diesel', 'Citroen Dispatch Diesel', 'Citroen DS3 Diesel', 'Citroen DS3 Petrol', 'Citroen DS4 Diesel', 'Citroen DS4 Petrol', 'Citroen DS5 Diesel', 'Citroen DS5 Petrol', 'Citroen Relay Diesel', 'Citroen Xsara Picasso Diesel', 'Citroen Xsara Picasso Petrol'],
    Dacia: ['Dacia Dokker Diesel', 'Dacia Dokker Petrol', 'Dacia Duster Diesel', 'Dacia Duster Petrol', 'Dacia Logan Diesel', 'Dacia Logan MCV Diesel', 'Dacia Logan MCV Petrol', 'Dacia Logan Petrol', 'Dacia Sandero Diesel', 'Dacia Sandero Petrol', 'Dacia Sandero Stepway Diesel', 'Dacia Sandero Stepway Petrol'],
    Fiat: ['Fiat 500 Diesel', 'Fiat 500 Petrol', 'Fiat 500L Diesel', 'Fiat 500L Petrol', 'Fiat 500X Diesel', 'Fiat 500X Petrol', 'Fiat Bravo Diesel', 'Fiat Bravo Petrol', 'Fiat Doblo Diesel', 'Fiat Doblo Petrol', 'Fiat Ducato Diesel', 'Fiat Grande Punto Diesel', 'Fiat Grande Punto Petrol', 'Fiat Panda Diesel', 'Fiat Panda Petrol', 'Fiat Punto Diesel', 'Fiat Punto Evo Diesel', 'Fiat Punto Evo Petrol', 'Fiat Punto Petrol', 'Fiat Qubo Diesel', 'Fiat Qubo Petrol', 'Fiat Scudo Diesel', 'Fiat Sedici Diesel', 'Fiat Sedici Petrol', 'Fiat Tipo Diesel', 'Fiat Tipo Petrol'],
    Ford: ['Ford B-Max Diesel', 'Ford B-Max Petrol', 'Ford C-Max Diesel', 'Ford C-Max Petrol', 'Ford EcoSport Diesel', 'Ford EcoSport Petrol', 'Ford Edge Diesel', 'Ford Fiesta Diesel', 'Ford Fiesta Petrol', 'Ford Focus C-Max Diesel', 'Ford Focus C-Max Petrol', 'Ford Focus Diesel', 'Ford Focus Petrol', 'Ford Fusion Diesel', 'Ford Fusion Petrol', 'Ford Galaxy Diesel', 'Ford Galaxy Petrol', 'Ford Grand C-Max Diesel', 'Ford Grand C-Max Petrol', 'Ford Ka Petrol', 'Ford Ka+ Petrol', 'Ford Kuga Diesel', 'Ford Kuga Petrol', 'Ford Mondeo Diesel', 'Ford Mondeo Petrol', 'Ford Mustang Petrol', 'Ford Puma Petrol', 'Ford Ranger Diesel', 'Ford S-Max Diesel', 'Ford S-Max Petrol', 'Ford Tourneo Connect Diesel', 'Ford Tourneo Connect Petrol', 'Ford Tourneo Custom Diesel', 'Ford Transit Connect Diesel', 'Ford Transit Custom Diesel', 'Ford Transit Diesel'],
    Honda: ['Honda Accord Diesel', 'Honda Accord Petrol', 'Honda Civic Diesel', 'Honda Civic Petrol', 'Honda CR-V Diesel', 'Honda CR-V Petrol', 'Honda CR-Z Petrol Hybrid', 'Honda FR-V Diesel', 'Honda FR-V Petrol', 'Honda HR-V Diesel', 'Honda HR-V Petrol', 'Honda Insight Petrol Hybrid', 'Honda Jazz Petrol', 'Honda Jazz Petrol Hybrid', 'Honda Legend Petrol', 'Honda S2000 Petrol'],
    Hyundai: ['Hyundai i10 Petrol', 'Hyundai i20 Diesel', 'Hyundai i20 Petrol', 'Hyundai i30 Diesel', 'Hyundai i30 Petrol', 'Hyundai i40 Diesel', 'Hyundai i40 Petrol', 'Hyundai i800 Diesel', 'Hyundai Ioniq Hybrid', 'Hyundai Ioniq Plug-in Hybrid', 'Hyundai ix20 Diesel', 'Hyundai ix20 Petrol', 'Hyundai ix35 Diesel', 'Hyundai ix35 Petrol', 'Hyundai Kona Diesel', 'Hyundai Kona Petrol', 'Hyundai Santa Fe Diesel', 'Hyundai Santa Fe Petrol', 'Hyundai Terracan Diesel', 'Hyundai Tiburon Petrol', 'Hyundai Trajet Diesel', 'Hyundai Trajet Petrol', 'Hyundai Tucson Diesel', 'Hyundai Tucson Petrol', 'Hyundai Veloster Petrol'],
    Iveco: ['Iveco Daily Diesel', 'Iveco EuroCargo Diesel'],
    Jaguar: ['Jaguar E-Pace Diesel', 'Jaguar E-Pace Petrol', 'Jaguar F-Pace Diesel', 'Jaguar F-Pace Petrol', 'Jaguar F-Type Petrol', 'Jaguar S-Type Diesel', 'Jaguar S-Type Petrol', 'Jaguar Sovereign Petrol', 'Jaguar Super V8 Petrol', 'Jaguar Vanden Plas Petrol', 'Jaguar X-Type Diesel', 'Jaguar X-Type Petrol', 'Jaguar XE Diesel', 'Jaguar XE Petrol', 'Jaguar XF Diesel', 'Jaguar XF Petrol', 'Jaguar XF Sportbrake Diesel', 'Jaguar XF Sportbrake Petrol', 'Jaguar XFR Petrol', 'Jaguar XJ Diesel', 'Jaguar XJ Petrol', 'Jaguar XJ12 Petrol', 'Jaguar XJ6 Petrol', 'Jaguar XJ8 Petrol', 'Jaguar XJR Petrol', 'Jaguar XJR-S Petrol', 'Jaguar XJS Petrol', 'Jaguar XK Petrol', 'Jaguar XK8 Petrol', 'Jaguar XKR Petrol', 'Jaguar XKR-S Petrol'],
    KIA: ['Kia Carens Diesel', 'Kia Carens Petrol', 'Kia Ceed Diesel', 'Kia Ceed Petrol', 'Kia Cerato Diesel', 'Kia Cerato Petrol', 'Kia Magentis Diesel', 'Kia Magentis Petrol', 'Kia Niro Hybrid', 'Kia Optima Diesel', 'Kia Optima Petrol', 'Kia Picanto Petrol', 'Kia Pro Ceed Diesel', 'Kia Pro Ceed Petrol', 'Kia Rio Diesel', 'Kia Rio Petrol', 'Kia Sedona Diesel', 'Kia Sedona Petrol', 'Kia Sorento Diesel', 'Kia Sorento Petrol', 'Kia Soul Diesel', 'Kia Soul Petrol', 'Kia Sportage Diesel', 'Kia Sportage Petrol', 'Kia Stinger Diesel', 'Kia Stinger Petrol', 'Kia Stonic Diesel', 'Kia Stonic Petrol', 'Kia Venga Diesel', 'Kia Venga Petrol'],
    LandRover: ['Land Rover Defender Diesel', 'Land Rover Defender Petrol', 'Land Rover Discovery 3 Diesel', 'Land Rover Discovery 4 Diesel', 'Land Rover Discovery 5 Diesel', 'Land Rover Discovery 5 Petrol', 'Land Rover Discovery Diesel', 'Land Rover Discovery Sport Diesel', 'Land Rover Discovery Sport Petrol', 'Land Rover Freelander 2 Diesel', 'Land Rover Freelander 2 Petrol', 'Land Rover Freelander Diesel', 'Land Rover Freelander Petrol'],
    Lexus: ['Lexus CT200h Hybrid', 'Lexus GS300 Petrol', 'Lexus GS450h Hybrid', 'Lexus IS200 Petrol', 'Lexus IS220d Diesel', 'Lexus IS250 Petrol', 'Lexus IS300h Hybrid', 'Lexus NX300h Hybrid', 'Lexus RX300 Petrol', 'Lexus RX350 Petrol', 'Lexus RX400h Hybrid', 'Lexus RX450h Hybrid', 'Lexus UX250h Hybrid'],
    Mazda: ['Mazda 2 Diesel', 'Mazda 2 Petrol', 'Mazda 3 Diesel', 'Mazda 3 Petrol', 'Mazda 5 Diesel', 'Mazda 5 Petrol', 'Mazda 6 Diesel', 'Mazda 6 Petrol', 'Mazda CX-3 Diesel', 'Mazda CX-3 Petrol', 'Mazda CX-30 Petrol', 'Mazda CX-5 Diesel', 'Mazda CX-5 Petrol', 'Mazda CX-7 Diesel', 'Mazda CX-7 Petrol', 'Mazda MX-5 Petrol', 'Mazda RX-8 Petrol'],
    Mercedesbenz: ['Mercedes A Class Diesel', 'Mercedes A Class Petrol', 'Mercedes B Class Diesel', 'Mercedes B Class Petrol', 'Mercedes C Class Coupe Diesel', 'Mercedes C Class Coupe Petrol', 'Mercedes C Class Diesel', 'Mercedes C Class Petrol', 'Mercedes CLA Class Diesel', 'Mercedes CLA Class Petrol', 'Mercedes CLC Class Diesel', 'Mercedes CLC Class Petrol', 'Mercedes CLK Class Diesel', 'Mercedes CLK Class Petrol', 'Mercedes CLS Class Diesel', 'Mercedes CLS Class Petrol', 'Mercedes E Class Coupe Diesel', 'Mercedes E Class Coupe Petrol', 'Mercedes E Class Diesel', 'Mercedes E Class Petrol', 'Mercedes G Class Diesel', 'Mercedes G Class Petrol', 'Mercedes GL Class Diesel', 'Mercedes GLA Class Diesel', 'Mercedes GLA Class Petrol', 'Mercedes GLB Class Diesel', 'Mercedes GLB Class Petrol', 'Mercedes GLC Class Diesel', 'Mercedes GLC Class Petrol', 'Mercedes GLE Class Diesel', 'Mercedes GLE Class Petrol', 'Mercedes GLS Class Diesel', 'Mercedes M Class Diesel', 'Mercedes M Class Petrol', 'Mercedes ML Class Diesel', 'Mercedes ML Class Petrol', 'Mercedes R Class Diesel', 'Mercedes S Class Coupe Petrol', 'Mercedes S Class Diesel', 'Mercedes S Class Petrol', 'Mercedes SL Class Petrol', 'Mercedes SLC Class Diesel', 'Mercedes SLC Class Petrol', 'Mercedes SLK Class Diesel', 'Mercedes SLK Class Petrol', 'Mercedes Sprinter Diesel', 'Mercedes V Class Diesel', 'Mercedes Vito Diesel', 'Mercedes X Class Diesel'],
    MINI: ['Mini Clubman Diesel', 'Mini Clubman Petrol', 'Mini Convertible Diesel', 'Mini Convertible Petrol', 'Mini Countryman Diesel', 'Mini Countryman Petrol', 'Mini Coupe Diesel', 'Mini Coupe Petrol', 'Mini Hatchback Diesel', 'Mini Hatchback Petrol', 'Mini Paceman Diesel', 'Mini Paceman Petrol', 'Mini Roadster Diesel', 'Mini Roadster Petrol'],
    Mitsubishi: ['Mitsubishi ASX Diesel', 'Mitsubishi ASX Petrol', 'Mitsubishi Colt Diesel', 'Mitsubishi Colt Petrol', 'Mitsubishi Eclipse Cross Petrol', 'Mitsubishi Grandis Diesel', 'Mitsubishi Grandis Petrol', 'Mitsubishi L200 Diesel', 'Mitsubishi Lancer Diesel', 'Mitsubishi Lancer Petrol', 'Mitsubishi Outlander Diesel', 'Mitsubishi Outlander Petrol', 'Mitsubishi Outlander Plug-in Hybrid', 'Mitsubishi Pajero Diesel', 'Mitsubishi Shogun Diesel', 'Mitsubishi Shogun Sport Diesel'],
    Nissan: ['Nissan 350Z Petrol', 'Nissan 370Z Petrol', 'Nissan Almera Diesel', 'Nissan Almera Petrol', 'Nissan Cabstar Diesel', 'Nissan Cube Petrol', 'Nissan GT-R Petrol', 'Nissan Juke Diesel', 'Nissan Juke Petrol', 'Nissan Leaf Electric', 'Nissan Micra Diesel', 'Nissan Micra Petrol', 'Nissan Murano Diesel', 'Nissan Murano Petrol', 'Nissan Navara Diesel', 'Nissan Note Diesel', 'Nissan Note Petrol', 'Nissan NV200 Diesel', 'Nissan NV400 Diesel', 'Nissan Pathfinder Diesel', 'Nissan Patrol Diesel', 'Nissan Pixo Petrol', 'Nissan Primastar Diesel', 'Nissan Primera Diesel', 'Nissan Primera Petrol', 'Nissan Pulsar Diesel', 'Nissan Pulsar Petrol', 'Nissan Qashqai Diesel', 'Nissan Qashqai Petrol', 'Nissan Qashqai+2 Diesel', 'Nissan Qashqai+2 Petrol', 'Nissan Terrano Diesel', 'Nissan Tiida Diesel', 'Nissan Tiida Petrol', 'Nissan X-Trail Diesel', 'Nissan X-Trail Petrol'],
    Peugeot: ['Peugeot 107 Petrol', 'Peugeot 108 Petrol', 'Peugeot 2008 Diesel', 'Peugeot 2008 Petrol', 'Peugeot 206 Diesel', 'Peugeot 206 Petrol', 'Peugeot 207 CC Diesel', 'Peugeot 207 CC Petrol', 'Peugeot 207 Diesel', 'Peugeot 207 Petrol', 'Peugeot 208 Diesel', 'Peugeot 208 Petrol', 'Peugeot 3008 Diesel', 'Peugeot 3008 Petrol', 'Peugeot 307 CC Diesel', 'Peugeot 307 CC Petrol', 'Peugeot 307 Diesel', 'Peugeot 307 Petrol', 'Peugeot 308 CC Diesel', 'Peugeot 308 CC Petrol', 'Peugeot 308 Diesel', 'Peugeot 308 Petrol', 'Peugeot 4007 Diesel', 'Peugeot 407 Coupe Diesel', 'Peugeot 407 Coupe Petrol', 'Peugeot 407 Diesel', 'Peugeot 407 Petrol', 'Peugeot 5008 Diesel', 'Peugeot 5008 Petrol', 'Peugeot 508 Diesel', 'Peugeot 508 Petrol', 'Peugeot 508 RXH Diesel Hybrid', 'Peugeot 607 Diesel', 'Peugeot 807 Diesel', 'Peugeot Bipper Diesel', 'Peugeot Boxer Diesel', 'Peugeot Expert Diesel', 'Peugeot Partner Diesel', 'Peugeot Partner Tepee Diesel', 'Peugeot RCZ Diesel', 'Peugeot RCZ Petrol', 'Peugeot Rifter Diesel', 'Peugeot Traveller Diesel'],
    RangeRover: ['Range Rover Diesel', 'Range Rover Evoque Diesel', 'Range Rover Evoque Petrol', 'Range Rover Petrol', 'Range Rover Sport Diesel', 'Range Rover Sport Petrol', 'Range Rover Velar Diesel', 'Range Rover Velar Petrol'],
    Renault: ['Renault Captur Diesel', 'Renault Captur Petrol', 'Renault Clio Diesel', 'Renault Clio Petrol', 'Renault Espace Diesel', 'Renault Fluence Electric', 'Renault Grand Modus Diesel', 'Renault Grand Modus Petrol', 'Renault Grand Scenic Diesel', 'Renault Grand Scenic Petrol', 'Renault Kadjar Diesel', 'Renault Kadjar Petrol', 'Renault Kangoo Diesel', 'Renault Kangoo Maxi Diesel', 'Renault Koleos Diesel', 'Renault Laguna Coupe Diesel', 'Renault Laguna Coupe Petrol', 'Renault Laguna Diesel', 'Renault Laguna Petrol', 'Renault Master Diesel', 'Renault Megane CC Diesel', 'Renault Megane CC Petrol', 'Renault Megane Diesel', 'Renault Megane Petrol', 'Renault Modus Diesel', 'Renault Modus Petrol', 'Renault Scenic Diesel', 'Renault Scenic Petrol', 'Renault Trafic Diesel', 'Renault Twingo Petrol', 'Renault Twizy Electric', 'Renault Wind Petrol', 'Renault Zoe Electric'],
    Seat: ['Seat Alhambra Diesel', 'Seat Alhambra Petrol', 'Seat Altea Diesel', 'Seat Altea Petrol', 'Seat Altea XL Diesel', 'Seat Altea XL Petrol', 'Seat Arona Diesel', 'Seat Arona Petrol', 'Seat Ateca Diesel', 'Seat Ateca Petrol', 'Seat Exeo Diesel', 'Seat Exeo Petrol', 'Seat Ibiza Diesel', 'Seat Ibiza Petrol', 'Seat Leon Diesel', 'Seat Leon Petrol', 'Seat Mii Petrol', 'Seat Tarraco Diesel', 'Seat Tarraco Petrol', 'Seat Toledo Diesel', 'Seat Toledo Petrol'],
    Skoda: ['Skoda Citigo Petrol', 'Skoda Fabia Diesel', 'Skoda Fabia Petrol', 'Skoda Kamiq Petrol', 'Skoda Karoq Diesel', 'Skoda Karoq Petrol', 'Skoda Kodiaq Diesel', 'Skoda Kodiaq Petrol', 'Skoda Octavia Diesel', 'Skoda Octavia Petrol', 'Skoda Rapid Diesel', 'Skoda Rapid Petrol', 'Skoda Rapid Spaceback Diesel', 'Skoda Rapid Spaceback Petrol', 'Skoda Roomster Diesel', 'Skoda Roomster Petrol', 'Skoda Scala Petrol', 'Skoda Superb Diesel', 'Skoda Superb Petrol', 'Skoda Yeti Diesel', 'Skoda Yeti Outdoor Diesel', 'Skoda Yeti Outdoor Petrol', 'Skoda Yeti Petrol'],
    Subaru: ['Subaru BRZ Petrol', 'Subaru Forester Diesel', 'Subaru Forester Petrol', 'Subaru Impreza Diesel', 'Subaru Impreza Petrol', 'Subaru Legacy Diesel', 'Subaru Legacy Petrol', 'Subaru Levorg Petrol', 'Subaru Outback Diesel', 'Subaru Outback Petrol', 'Subaru Tribeca Petrol', 'Subaru WRX STI Petrol', 'Subaru XV Diesel', 'Subaru XV Petrol'],
    Suzuki: ['Suzuki Alto Petrol', 'Suzuki Baleno Petrol', 'Suzuki Celerio Petrol', 'Suzuki Grand Vitara Diesel', 'Suzuki Grand Vitara Petrol', 'Suzuki Ignis Petrol', 'Suzuki Jimny Petrol', 'Suzuki Splash Diesel', 'Suzuki Splash Petrol', 'Suzuki Swift Diesel', 'Suzuki Swift Petrol', 'Suzuki SX4 Diesel', 'Suzuki SX4 Petrol', 'Suzuki SX4 S-Cross Diesel', 'Suzuki SX4 S-Cross Petrol', 'Suzuki Vitara Diesel', 'Suzuki Vitara Petrol'],
    Toyota: ['Toyota Alphard Petrol', 'Toyota Auris Diesel', 'Toyota Auris Petrol', 'Toyota Auris Petrol Hybrid', 'Toyota Avensis Diesel', 'Toyota Avensis Petrol', 'Toyota Aygo Petrol', 'Toyota C-HR Petrol', 'Toyota C-HR Petrol Hybrid', 'Toyota Celica Petrol', 'Toyota Corolla Diesel', 'Toyota Corolla Petrol', 'Toyota Corolla Petrol Hybrid', 'Toyota Estima Petrol Hybrid', 'Toyota GT86 Petrol', 'Toyota Hilux Diesel', 'Toyota IQ Petrol', 'Toyota Land Cruiser Amazon Diesel', 'Toyota Land Cruiser Colorado Diesel', 'Toyota Land Cruiser Diesel', 'Toyota Land Cruiser Petrol', 'Toyota Land Cruiser Prado Diesel', 'Toyota Land Cruiser V8 Diesel', 'Toyota MR2 Petrol', 'Toyota Previa Diesel', 'Toyota Previa Petrol', 'Toyota Prius Petrol Hybrid', 'Toyota Prius Plug-in Hybrid', 'Toyota Prius+ Petrol Hybrid', 'Toyota PROACE Diesel', 'Toyota RAV4 Diesel', 'Toyota RAV4 Petrol', 'Toyota RAV4 Petrol Hybrid', 'Toyota Urban Cruiser Diesel', 'Toyota Urban Cruiser Petrol', 'Toyota Verso Diesel', 'Toyota Verso Petrol', 'Toyota Verso-S Diesel', 'Toyota Verso-S Petrol', 'Toyota Yaris Diesel', 'Toyota Yaris Petrol', 'Toyota Yaris Petrol Hybrid'],
    Vauxhall: ['Vauxhall Adam Petrol', 'Vauxhall Agila Petrol', 'Vauxhall Ampera Petrol Hybrid', 'Vauxhall Antara Diesel', 'Vauxhall Astra GTC Diesel', 'Vauxhall Astra GTC Petrol', 'Vauxhall Astra Diesel', 'Vauxhall Astra Petrol', 'Vauxhall Cascada Diesel', 'Vauxhall Cascada Petrol', 'Vauxhall Combo Diesel', 'Vauxhall Corsa Diesel', 'Vauxhall Corsa Petrol', 'Vauxhall Crossland X Diesel', 'Vauxhall Crossland X Petrol', 'Vauxhall Grandland X Diesel', 'Vauxhall Grandland X Petrol', 'Vauxhall Insignia Country Tourer Diesel', 'Vauxhall Insignia Grand Sport Diesel', 'Vauxhall Insignia Grand Sport Petrol', 'Vauxhall Insignia Diesel', 'Vauxhall Insignia Petrol', 'Vauxhall Meriva Diesel', 'Vauxhall Meriva Petrol', 'Vauxhall Mokka Diesel', 'Vauxhall Mokka Petrol', 'Vauxhall Mokka X Diesel', 'Vauxhall Mokka X Petrol', 'Vauxhall Movano Diesel', 'Vauxhall Signum Diesel', 'Vauxhall Signum Petrol', 'Vauxhall Tigra Petrol', 'Vauxhall Vectra Diesel', 'Vauxhall Vectra Petrol', 'Vauxhall Viva Petrol', 'Vauxhall Vivaro Diesel', 'Vauxhall VX220 Petrol', 'Vauxhall VXR8 Petrol', 'Vauxhall Zafira Diesel', 'Vauxhall Zafira Petrol', 'Vauxhall Zafira Tourer Diesel', 'Vauxhall Zafira Tourer Petrol'],
    Volkswagen: ['Volkswagen Amarok Diesel', 'Volkswagen Arteon Diesel', 'Volkswagen Arteon Petrol', 'Volkswagen Beetle Diesel', 'Volkswagen Beetle Petrol', 'Volkswagen Bora Diesel', 'Volkswagen Bora Petrol', 'Volkswagen Caddy Diesel', 'Volkswagen Caddy Maxi Diesel', 'Volkswagen Caddy Maxi Life Diesel', 'Volkswagen CC Diesel', 'Volkswagen CC Petrol', 'Volkswagen Crafter Diesel', 'Volkswagen Eos Diesel', 'Volkswagen Eos Petrol', 'Volkswagen Fox Petrol', 'Volkswagen Golf Diesel', 'Volkswagen Golf Plus Diesel', 'Volkswagen Golf Plus Petrol', 'Volkswagen Golf Petrol', 'Volkswagen Golf SV Diesel', 'Volkswagen Golf SV Petrol', 'Volkswagen Jetta Diesel', 'Volkswagen Jetta Petrol', 'Volkswagen Lupo Petrol', 'Volkswagen Passat Alltrack Diesel', 'Volkswagen Passat CC Diesel', 'Volkswagen Passat CC Petrol', 'Volkswagen Passat Diesel', 'Volkswagen Passat Petrol', 'Volkswagen Phaeton Diesel', 'Volkswagen Phaeton Petrol', 'Volkswagen Polo Diesel', 'Volkswagen Polo Petrol', 'Volkswagen Scirocco Diesel', 'Volkswagen Scirocco Petrol', 'Volkswagen Sharan Diesel', 'Volkswagen Sharan Petrol', 'Volkswagen T-Cross Petrol', 'Volkswagen T-Roc Diesel', 'Volkswagen T-Roc Petrol', 'Volkswagen Tiguan Allspace Diesel', 'Volkswagen Tiguan Allspace Petrol', 'Volkswagen Tiguan Diesel', 'Volkswagen Tiguan Petrol', 'Volkswagen Touareg Diesel', 'Volkswagen Touareg Petrol', 'Volkswagen Touareg Petrol Hybrid', 'Volkswagen Touran Diesel', 'Volkswagen Touran Petrol', 'Volkswagen Transporter Diesel', 'Volkswagen Up! Petrol'],
    Volvo: ['Volvo C30 Diesel', 'Volvo C30 Petrol', 'Volvo C70 Diesel', 'Volvo C70 Petrol', 'Volvo S40 Diesel', 'Volvo S40 Petrol', 'Volvo S60 Cross Country Diesel', 'Volvo S60 Diesel', 'Volvo S60 Petrol', 'Volvo S80 Diesel', 'Volvo S80 Petrol', 'Volvo S90 Diesel', 'Volvo S90 Petrol', 'Volvo V40 Cross Country Diesel', 'Volvo V40 Cross Country Petrol', 'Volvo V40 Diesel', 'Volvo V40 Petrol', 'Volvo V50 Diesel', 'Volvo V50 Petrol', 'Volvo V60 Cross Country Diesel', 'Volvo V60 Cross Country Petrol', 'Volvo V60 Diesel', 'Volvo V60 Petrol', 'Volvo V70 Diesel', 'Volvo V70 Petrol', 'Volvo V90 Cross Country Diesel', 'Volvo V90 Cross Country Petrol', 'Volvo V90 Diesel', 'Volvo V90 Petrol', 'Volvo XC40 Diesel', 'Volvo XC40 Petrol', 'Volvo XC60 Diesel', 'Volvo XC60 Petrol', 'Volvo XC70 Diesel', 'Volvo XC70 Petrol', 'Volvo XC90 Diesel', 'Volvo XC90 Petrol', 'Volvo XC90 Plug-in Hybrid']
  };

  function populateSelect(selectEl, optionsArray, defaultText) {
    if (!selectEl) return;
    selectEl.innerHTML = '<option value="">' + defaultText + '</option>';
    optionsArray.forEach(function (item) {
      var opt = document.createElement('option');
      opt.value = item;
      opt.textContent = item;
      selectEl.appendChild(opt);
    });
  }

  function initDropdownCascade() {
    var makeSelect = document.getElementById('make-select');
    var seriesSelect = document.getElementById('series-select');
    var yearSelect = document.getElementById('year-select');
    var partSelect = document.getElementById('part-select');

    if (!makeSelect) return;

    makeSelect.addEventListener('change', function () {
      var selectedMake = this.value;
      var normalizedMake = selectedMake.replace(/[\s\-_]+/g, '');
      var seriesList = carSeries[normalizedMake] || carSeries[selectedMake] || [];

      if (seriesSelect) populateSelect(seriesSelect, seriesList, 'Select Series');
      if (yearSelect) yearSelect.innerHTML = '<option value="">Select Year</option>';
      if (partSelect) partSelect.innerHTML = '<option value="">Select Part</option>';
    });

    if (seriesSelect) {
      seriesSelect.addEventListener('change', function () {
        if (yearSelect) populateSelect(yearSelect, fixedYears, 'Select Year');
        if (partSelect) partSelect.innerHTML = '<option value="">Select Part</option>';
      });
    }

    if (yearSelect) {
      yearSelect.addEventListener('change', function () {
        if (partSelect) populateSelect(partSelect, carParts, 'Select Part');
      });
    }

    // Custom quote button — two historical IDs both used across the site.
    ['custom-quote-btn', 'bg-red-500'].forEach(function (btnId) {
      var btn = document.getElementById(btnId);
      if (!btn) return;
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var make = makeSelect ? makeSelect.value : '';
        var series = seriesSelect ? seriesSelect.value : '';
        var year = yearSelect ? yearSelect.value : '';
        var part = partSelect ? partSelect.value : '';

        if (!make) {
          if (typeof Swal !== 'undefined') {
            Swal.fire({ icon: 'error', title: 'Invalid Selection', text: 'Please select a make before proceeding.' });
          } else {
            alert('Please select a make before proceeding.');
          }
          return;
        }

        var targetUrl = '/form/form?reg=' + encodeURIComponent(make) +
          '&year=' + encodeURIComponent(year) +
          '&series=' + encodeURIComponent(series) +
          '&part=' + encodeURIComponent(part);
        window.location.href = targetUrl;
      });
    });
  }

  // --------------------------------------------------------------------
  // 5. BOOTSTRAP ON DOM READY
  // --------------------------------------------------------------------
  function boot() {
    initCanonicalVrmCapture();
    initVrmListeners();
    initDropdownCascade();
    handleScrollAnimation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

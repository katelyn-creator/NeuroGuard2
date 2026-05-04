/**
 * NeuroGuard — cerebral energy analysis (client-side demo)
 */
(function () {
  var form = document.getElementById("analysisForm");
  var loading = document.getElementById("loadingOverlay");
  var results = document.getElementById("resultsSection");
  var formCard = document.getElementById("toolCardBody");

  if (!form || !loading || !results) return;

  var fields = {
    cholesterol: document.getElementById("cholesterol"),
    systolic: document.getElementById("systolic"),
    diastolic: document.getElementById("diastolic"),
    glucose: document.getElementById("glucose"),
    homocysteine: document.getElementById("homocysteine"),
    age: document.getElementById("age"),
    smoking: document.getElementById("smoking"),
    bmi: document.getElementById("bmi"),
  };

  var presets = {
    healthy: {
      cholesterol: 172,
      systolic: 112,
      diastolic: 74,
      glucose: 85,
      homocysteine: 9,
      age: 29,
      smoking: "never",
      bmi: 23.1,
    },
    risk: {
      cholesterol: 263,
      systolic: 158,
      diastolic: 96,
      glucose: 228,
      homocysteine: 22,
      age: 67,
      smoking: "current",
      bmi: 34.7,
    },
  };

  document.getElementById("demoHealthy")?.addEventListener("click", function () {
    applyPreset(presets.healthy);
  });
  document.getElementById("demoRisk")?.addEventListener("click", function () {
    applyPreset(presets.risk);
  });

  function applyPreset(p) {
    fields.cholesterol.value = p.cholesterol;
    fields.systolic.value = p.systolic;
    fields.diastolic.value = p.diastolic;
    fields.glucose.value = p.glucose;
    fields.homocysteine.value = p.homocysteine;
    fields.age.value = p.age;
    fields.smoking.value = p.smoking;
    fields.bmi.value = p.bmi;
  }

  function clamp(x, min, max) {
    return Math.min(max, Math.max(min, x));
  }

  function parseNum(el) {
    var v = parseFloat(el.value);
    return isNaN(v) ? null : v;
  }

  function arcLength(pathEl) {
    if (!pathEl || typeof pathEl.getTotalLength !== "function") return Math.PI * 48;
    try {
      var len = pathEl.getTotalLength();
      /* Hidden SVG paths can report 0 in some engines */
      return len > 2 ? len : Math.PI * 48;
    } catch (e) {
      return Math.PI * 48;
    }
  }

  function computeScores(inputs) {
    var sys = inputs.systolic;
    var chol = inputs.cholesterol;
    var glu = inputs.glucose;
    var homo = inputs.homocysteine;
    var bmi = inputs.bmi;

    var vfe = clamp(1 - ((sys - 120) * 0.003 + (chol - 200) * 0.001), 0, 1);
    var noc = clamp(1 - ((glu - 100) * 0.004 + (homo - 15) * 0.01), 0, 1);
    var isi = clamp(homo * 0.002 + (bmi - 25) * 0.001, 0, 1);
    var ces = clamp(vfe * 0.4 + noc * 0.4 + (1 - isi) * 0.2, 0, 1);

    return { vascularFlowEfficiency: vfe, neuronalOxygenCoherence: noc, inflammatoryStressIndex: isi, cerebralEnergyScore: ces };
  }

  function metricColor(kind, value) {
    if (kind === "vfe") {
      if (value >= 0.88) return "var(--success)";
      if (value >= 0.75) return "var(--warning)";
      return "var(--danger)";
    }
    if (kind === "noc") {
      if (value >= 0.8) return "var(--success)";
      if (value >= 0.65) return "var(--warning)";
      return "var(--danger)";
    }
    if (kind === "isi") {
      if (value <= 0.03) return "var(--success)";
      if (value <= 0.08) return "var(--warning)";
      return "var(--danger)";
    }
    return "var(--accent)";
  }

  function cesColor(ces) {
    if (ces >= 0.85) return "var(--success)";
    if (ces >= 0.7) return "var(--warning)";
    return "var(--danger)";
  }

  function riskLabel(ces) {
    if (ces >= 0.85) {
      return {
        title: "Low Risk",
        body:
          "Your modeled cerebral energy profile suggests relatively efficient vascular flow, coherent oxygen delivery signaling, and limited inflammatory stress relative to this demo model. This does not rule out disease — only a clinician can interpret your real risk.",
      };
    }
    if (ces >= 0.7 && ces < 0.85) {
      return {
        title: "Elevated Risk",
        body:
          "One or more modeled pathways (pressure/cholesterol, glucose/homocysteine, or inflammatory load) are pulling your score toward the caution zone. This is a prototype visualization, not a diagnosis — discuss real screening with your physician.",
      };
    }
    return {
      title: "High Risk",
      body:
        "In this demo model, multiple inputs align with higher vascular stress or lower modeled coherence. High risk here is a mathematical flag for education only. Seek professional evaluation for any health concerns.",
    };
  }

  function setGaugeArc(pathEl, t) {
    if (!pathEl) return;
    var len = arcLength(pathEl);
    pathEl.style.strokeDasharray = String(len);
    pathEl.style.strokeDashoffset = String(len * (1 - clamp(t, 0, 1)));
  }

  function animateGauge(pathEl, target, duration, done) {
    var start = performance.now();
    var from = 0;
    function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      setGaugeArc(pathEl, from + (target - from) * eased);
      if (p < 1) requestAnimationFrame(frame);
      else {
        setGaugeArc(pathEl, target);
        if (done) done();
      }
    }
    requestAnimationFrame(frame);
  }

  function animateNumber(el, target, decimals, duration) {
    if (!el) return;
    var start = performance.now();
    var from = 0;
    function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = from + (target - from) * eased;
      el.textContent = v.toFixed(decimals);
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(frame);
  }

  var lastInputs = null;
  var lastScores = null;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var inputs = {
      cholesterol: parseNum(fields.cholesterol),
      systolic: parseNum(fields.systolic),
      diastolic: parseNum(fields.diastolic),
      glucose: parseNum(fields.glucose),
      homocysteine: parseNum(fields.homocysteine),
      age: parseNum(fields.age),
      bmi: parseNum(fields.bmi),
      smoking: fields.smoking.value,
    };

    if (
      inputs.cholesterol == null ||
      inputs.systolic == null ||
      inputs.diastolic == null ||
      inputs.glucose == null ||
      inputs.homocysteine == null ||
      inputs.age == null ||
      inputs.bmi == null
    ) {
      alert("Please fill in all numeric fields with valid numbers.");
      return;
    }

    lastInputs = inputs;
    lastScores = computeScores(inputs);

    loading.classList.add("active");
    loading.setAttribute("aria-hidden", "false");
    if (formCard) formCard.setAttribute("aria-busy", "true");

    window.setTimeout(function () {
      loading.classList.remove("active");
      loading.setAttribute("aria-hidden", "true");
      if (formCard) formCard.removeAttribute("aria-busy");
      results.classList.add("visible");
      results.scrollIntoView({ behavior: "smooth", block: "nearest" });

      var s = lastScores;
      var vfePath = document.getElementById("gaugeArcVfe");
      var nocPath = document.getElementById("gaugeArcNoc");
      var isiPath = document.getElementById("gaugeArcIsi");

      document.getElementById("vfeValue").textContent = "0.00";
      document.getElementById("nocValue").textContent = "0.00";
      document.getElementById("isiValue").textContent = "0.00";

      vfePath.style.stroke = metricColor("vfe", s.vascularFlowEfficiency);
      nocPath.style.stroke = metricColor("noc", s.neuronalOxygenCoherence);
      isiPath.style.stroke = metricColor("isi", s.inflammatoryStressIndex);

      setGaugeArc(vfePath, 0);
      setGaugeArc(nocPath, 0);
      setGaugeArc(isiPath, 0);

      animateGauge(vfePath, s.vascularFlowEfficiency, 900, function () {
        document.getElementById("vfeValue").textContent = s.vascularFlowEfficiency.toFixed(2);
      });
      window.setTimeout(function () {
        animateGauge(nocPath, s.neuronalOxygenCoherence, 900, function () {
          document.getElementById("nocValue").textContent = s.neuronalOxygenCoherence.toFixed(2);
        });
      }, 120);
      window.setTimeout(function () {
        animateGauge(isiPath, s.inflammatoryStressIndex, 900, function () {
          document.getElementById("isiValue").textContent = s.inflammatoryStressIndex.toFixed(2);
        });
      }, 240);

      var big = document.getElementById("cesDisplay");
      big.style.color = cesColor(s.cerebralEnergyScore);
      animateNumber(big, s.cerebralEnergyScore, 2, 1400);

      var risk = riskLabel(s.cerebralEnergyScore);
      var rc = document.getElementById("riskCard");
      rc.style.borderColor =
        s.cerebralEnergyScore >= 0.85
          ? "rgba(16, 185, 129, 0.35)"
          : s.cerebralEnergyScore >= 0.7
            ? "rgba(245, 158, 11, 0.35)"
            : "rgba(239, 68, 68, 0.35)";
      document.getElementById("riskTitle").textContent = risk.title;
      document.getElementById("riskBody").textContent = risk.body;
    }, 2500);
  });

  document.getElementById("downloadReport")?.addEventListener("click", function () {
    if (!lastInputs || !lastScores) return;
    var i = lastInputs;
    var sc = lastScores;
    var lines = [
      "NEUROGUARD — CEREBRAL ENERGY ANALYSIS (DEMO REPORT)",
      "=====================================================",
      "",
      "INPUTS",
      "------",
      "Total Cholesterol (mg/dL): " + i.cholesterol,
      "Blood Pressure Systolic (mmHg): " + i.systolic,
      "Blood Pressure Diastolic (mmHg): " + i.diastolic,
      "Fasting Glucose (mg/dL): " + i.glucose,
      "Homocysteine (µmol/L): " + i.homocysteine,
      "Age (years): " + i.age,
      "Smoking: " + i.smoking,
      "BMI: " + i.bmi,
      "",
      "MODELED METRICS (PROTOTYPE FORMULAS)",
      "-------------------------------------",
      "Vascular Flow Efficiency: " + sc.vascularFlowEfficiency.toFixed(3),
      "Neuronal Oxygen Coherence: " + sc.neuronalOxygenCoherence.toFixed(3),
      "Inflammatory Stress Index: " + sc.inflammatoryStressIndex.toFixed(3),
      "Cerebral Energy Score: " + sc.cerebralEnergyScore.toFixed(3),
      "",
      "INTERPRETATION: " + riskLabel(sc.cerebralEnergyScore).title,
      "",
      "DISCLAIMER: NeuroGuard is a research tool and does not constitute medical advice. Consult your physician.",
    ];
    var blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "neuroguard-report.txt";
    a.click();
    URL.revokeObjectURL(url);
  });
})();

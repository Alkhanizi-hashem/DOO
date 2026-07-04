const STORAGE_KEY = "service-triage-decision-desk-v2";

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const staffNames = ["Staff A", "Staff B", "Staff C", "Staff D", "Staff E", "Staff F", "Staff G", "Staff H"];

const defaultState = {
  selectedId: "req-review-threat",
  sortByPriority: true,
  staffAvailable: 2,
  slotsLeft: 3,
  refundApprovalLimit: 150,
  vipListAvailable: true,
  knowledgeBaseAvailable: true,
  requests: [
    {
      id: "req-vip-cancel",
      title: "VIP booking canceled",
      customer: "Mariam Al Khalifa",
      type: "VIP booking canceled",
      channel: "Phone",
      vip: true,
      refundAmount: 0,
      needsSlot: true,
      urgency: 4,
      emotion: 3,
      reputation: 4,
      aiConfidence: 2,
      incoming:
        "My VIP booking was canceled. I need this fixed today and I do not want to explain everything again.",
    },
    {
      id: "req-new-booking",
      title: "New customer wants earliest slot today",
      customer: "Omar Hassan",
      type: "New customer booking",
      channel: "Web chat",
      vip: false,
      refundAmount: 0,
      needsSlot: true,
      urgency: 3,
      emotion: 1,
      reputation: 2,
      aiConfidence: 5,
      incoming: "Hi, I am a new customer. Can I book the earliest available appointment today?",
    },
    {
      id: "req-double-charge",
      title: "Angry customer charged twice",
      customer: "Layla Nasser",
      type: "Double charge complaint",
      channel: "WhatsApp",
      vip: false,
      refundAmount: 220,
      needsSlot: false,
      urgency: 4,
      emotion: 5,
      reputation: 4,
      aiConfidence: 3,
      incoming: "I was charged twice and nobody is answering. Refund me now.",
    },
    {
      id: "req-pricing",
      title: "Simple pricing question",
      customer: "Sara Ali",
      type: "Pricing question",
      channel: "Instagram DM",
      vip: false,
      refundAmount: 0,
      needsSlot: false,
      urgency: 1,
      emotion: 1,
      reputation: 1,
      aiConfidence: 5,
      incoming: "How much is the standard appointment and what is included?",
    },
    {
      id: "req-review-threat",
      title: "Urgent issue, threatens bad review",
      customer: "Khalid Mahmood",
      type: "Urgent issue with review threat",
      channel: "Phone",
      vip: false,
      refundAmount: 0,
      needsSlot: false,
      urgency: 5,
      emotion: 5,
      reputation: 5,
      aiConfidence: 2,
      incoming: "This is urgent. If nobody fixes it now, I am leaving a bad review today.",
    },
  ],
};

const fields = {};
let state = loadState();
let toastTimeout = 0;

document.addEventListener("DOMContentLoaded", () => {
  bindElements();
  bindEvents();
  render();
});

function bindElements() {
  [
    "staffInput",
    "slotsInput",
    "refundLimitInput",
    "copySummaryButton",
    "copyMessageButton",
    "resetButton",
    "sortButton",
    "requestList",
    "selectedTitle",
    "selectedDecision",
    "customerInput",
    "typeInput",
    "channelInput",
    "vipInput",
    "refundInput",
    "slotInput",
    "urgencyInput",
    "emotionInput",
    "reputationInput",
    "aiConfidenceInput",
    "urgencyValue",
    "emotionValue",
    "reputationValue",
    "aiConfidenceValue",
    "messageInput",
    "routeDecision",
    "ownerDecision",
    "nextActionDecision",
    "resourceDecision",
    "scoreRing",
    "selectedScore",
    "scoreLabel",
    "reasonList",
    "outboundMessage",
    "internalMessage",
    "vipListInput",
    "knowledgeBaseInput",
    "ruleStaff",
    "ruleSlots",
    "ruleRefund",
    "rankingList",
    "firstPriority",
    "aiResolvedCount",
    "staffLoad",
    "managerApprovals",
    "toast",
  ].forEach((id) => {
    fields[id] = document.getElementById(id);
  });
}

function bindEvents() {
  fields.staffInput.addEventListener("input", () => {
    state.staffAvailable = clampNumber(fields.staffInput.value, 0, 8);
    saveAndRender();
  });

  fields.slotsInput.addEventListener("input", () => {
    state.slotsLeft = clampNumber(fields.slotsInput.value, 0, 12);
    saveAndRender();
  });

  fields.refundLimitInput.addEventListener("input", () => {
    state.refundApprovalLimit = clampNumber(fields.refundLimitInput.value, 0, 5000);
    saveAndRender();
  });

  fields.vipListInput.addEventListener("change", () => {
    state.vipListAvailable = fields.vipListInput.checked;
    saveAndRender();
  });

  fields.knowledgeBaseInput.addEventListener("change", () => {
    state.knowledgeBaseAvailable = fields.knowledgeBaseInput.checked;
    saveAndRender();
  });

  fields.sortButton.addEventListener("click", () => {
    state.sortByPriority = !state.sortByPriority;
    showToast(state.sortByPriority ? "Queue sorted by priority." : "Queue shown in arrival order.");
    saveAndRender();
  });

  fields.resetButton.addEventListener("click", () => {
    state = structuredClone(defaultState);
    localStorage.removeItem(STORAGE_KEY);
    showToast("Prototype data reset.");
    render();
  });

  fields.copySummaryButton.addEventListener("click", copyPlan);
  fields.copyMessageButton.addEventListener("click", copySelectedMessage);

  [
    "customerInput",
    "typeInput",
    "channelInput",
    "vipInput",
    "refundInput",
    "slotInput",
    "urgencyInput",
    "emotionInput",
    "reputationInput",
    "aiConfidenceInput",
    "messageInput",
  ].forEach((id) => {
    fields[id].addEventListener("input", updateSelectedRequest);
  });
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(defaultState);

  try {
    const parsed = JSON.parse(saved);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      requests: mergeRequests(parsed.requests),
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function mergeRequests(savedRequests = []) {
  const byId = new Map(savedRequests.map((request) => [request.id, request]));
  return defaultState.requests.map((request) => ({
    ...request,
    ...byId.get(request.id),
  }));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function saveAndRender() {
  saveState();
  render();
}

function updateSelectedRequest() {
  const request = getSelectedRequest();
  if (!request) return;

  Object.assign(request, {
    title: fields.typeInput.value,
    customer: fields.customerInput.value.trim() || "Unknown customer",
    type: fields.typeInput.value,
    channel: fields.channelInput.value,
    vip: fields.vipInput.value === "yes",
    refundAmount: clampNumber(fields.refundInput.value, 0, 10000),
    needsSlot: fields.slotInput.value === "yes",
    urgency: clampNumber(fields.urgencyInput.value, 1, 5),
    emotion: clampNumber(fields.emotionInput.value, 1, 5),
    reputation: clampNumber(fields.reputationInput.value, 1, 5),
    aiConfidence: clampNumber(fields.aiConfidenceInput.value, 1, 5),
    incoming: fields.messageInput.value,
  });

  saveAndRender();
}

function render() {
  const plan = buildPlan();
  const selectedRequest = getSelectedRequest();
  const selectedDecision = plan.items.find((item) => item.id === selectedRequest.id) || plan.items[0];

  fields.staffInput.value = state.staffAvailable;
  fields.slotsInput.value = state.slotsLeft;
  fields.refundLimitInput.value = state.refundApprovalLimit;
  fields.vipListInput.checked = state.vipListAvailable;
  fields.knowledgeBaseInput.checked = state.knowledgeBaseAvailable;
  fields.sortButton.title = state.sortByPriority ? "Show arrival order" : "Sort by priority";

  renderRules();
  renderMetrics(plan);
  renderRequestList(plan);
  renderSelectedRequest(selectedRequest, selectedDecision);
  renderRanking(plan);
}

function renderRules() {
  fields.ruleStaff.textContent = state.staffAvailable;
  fields.ruleSlots.textContent = state.slotsLeft;
  fields.ruleRefund.textContent = moneyFormatter.format(state.refundApprovalLimit);
}

function renderMetrics(plan) {
  fields.firstPriority.textContent = plan.items[0]?.title || "-";
  fields.aiResolvedCount.textContent = String(plan.aiResolvedCount);
  fields.staffLoad.textContent = `${plan.staffUsed} / ${state.staffAvailable}`;
  fields.managerApprovals.textContent = String(plan.managerApprovalCount);
}

function renderRequestList(plan) {
  const ordered = state.sortByPriority
    ? plan.items
    : state.requests.map((request) => plan.items.find((item) => item.id === request.id));

  fields.requestList.innerHTML = "";
  ordered.forEach((request, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `request-card ${request.tone}${request.id === state.selectedId ? " active" : ""}`;
    button.innerHTML = `
      <header>
        <h3>${index + 1}. ${escapeHtml(request.title)}</h3>
        <span class="request-score">${formatScore(request.score)}</span>
      </header>
      <div class="request-meta">
        <span>${escapeHtml(request.customer)} | ${escapeHtml(request.channel)}</span>
        <span class="status-tag ${request.tone}">${escapeHtml(request.route)}</span>
      </div>
    `;
    button.addEventListener("click", () => {
      state.selectedId = request.id;
      saveAndRender();
    });
    fields.requestList.appendChild(button);
  });
}

function renderSelectedRequest(request, decision) {
  fields.selectedTitle.textContent = request.title;
  fields.selectedDecision.textContent = decision.route;
  fields.selectedDecision.className = `decision-pill ${decision.tone}`;

  fields.customerInput.value = request.customer;
  fields.typeInput.value = request.type;
  fields.channelInput.value = request.channel;
  fields.vipInput.value = request.vip ? "yes" : "no";
  fields.refundInput.value = request.refundAmount;
  fields.slotInput.value = request.needsSlot ? "yes" : "no";
  fields.urgencyInput.value = request.urgency;
  fields.emotionInput.value = request.emotion;
  fields.reputationInput.value = request.reputation;
  fields.aiConfidenceInput.value = request.aiConfidence;
  fields.messageInput.value = request.incoming;

  fields.urgencyValue.textContent = request.urgency;
  fields.emotionValue.textContent = request.emotion;
  fields.reputationValue.textContent = request.reputation;
  fields.aiConfidenceValue.textContent = request.aiConfidence;

  fields.routeDecision.textContent = `${decision.priorityLabel} (${formatScore(decision.score)})`;
  fields.ownerDecision.textContent = decision.owner;
  fields.nextActionDecision.textContent = decision.nextAction;
  fields.resourceDecision.textContent = `${request.aiConfidence}/5 (${getAiConfidenceLabel(request.aiConfidence)})`;

  const scoreDegrees = Math.round((decision.score / 100) * 360);
  fields.scoreRing.style.background = `conic-gradient(${decision.color} ${scoreDegrees}deg, var(--line) 0deg)`;
  fields.selectedScore.textContent = formatScore(decision.score);
  fields.scoreLabel.textContent = decision.priorityLabel;

  fields.reasonList.innerHTML = "";
  decision.reasons.forEach((reason) => {
    const item = document.createElement("div");
    item.className = "reason";
    item.textContent = reason;
    fields.reasonList.appendChild(item);
  });

  fields.outboundMessage.value = decision.customerMessage;
  fields.internalMessage.value = decision.internalMessage;
}

function renderRanking(plan) {
  fields.rankingList.innerHTML = "";
  plan.items.forEach((request) => {
    const item = document.createElement("li");
    item.innerHTML = `
      <div class="ranking-item">
        <div>
          <strong>${escapeHtml(request.title)}</strong>
          <span>${escapeHtml(request.route)}</span>
        </div>
        <span class="status-tag ${request.tone}">${formatScore(request.score)}</span>
      </div>
      <div class="decision-field-grid">
        <div class="decision-field">
          <span>Priority</span>
          <strong>${escapeHtml(request.priorityLabel)} (${formatScore(request.score)})</strong>
        </div>
        <div class="decision-field">
          <span>AI confidence</span>
          <strong>${request.aiConfidence}/5 (${getAiConfidenceLabel(request.aiConfidence)})</strong>
        </div>
        <div class="decision-field">
          <span>Recommended action</span>
          <strong>${escapeHtml(request.nextAction)}</strong>
        </div>
        <div class="decision-field">
          <span>Owner</span>
          <strong>${escapeHtml(request.owner)}</strong>
        </div>
        <div class="decision-field wide">
          <span>Suggested response</span>
          <p>${escapeHtml(request.customerMessage)}</p>
        </div>
        <div class="decision-field wide">
          <span>Reason</span>
          <p>${escapeHtml(request.sortReason)}</p>
        </div>
      </div>
      <p class="ranking-risk"><strong>If delayed:</strong> ${escapeHtml(request.businessRisk)}</p>
      <p class="ranking-loss"><strong>Business loss:</strong> ${escapeHtml(request.businessLoss)}</p>
      <div class="score-breakdown">${escapeHtml(request.scoreBreakdown)}</div>
    `;
    fields.rankingList.appendChild(item);
  });
}

function buildPlan() {
  const scored = state.requests
    .map((request) => {
      const scoreDetails = getPriorityScore(request);
      return {
        ...request,
        score: scoreDetails.score,
        scoreDetails,
      };
    })
    .sort((a, b) => {
      const scoreDifference = b.score - a.score;
      if (scoreDifference) return scoreDifference;
      const urgencyDifference = b.urgency - a.urgency;
      if (urgencyDifference) return urgencyDifference;
      const reputationDifference = b.reputation - a.reputation;
      if (reputationDifference) return reputationDifference;
      return a.aiConfidence - b.aiConfidence;
    });

  const context = {
    staffUsed: 0,
    slotUsed: 0,
    managerApprovalCount: 0,
    aiResolvedCount: 0,
  };

  const items = scored.map((request) => makeDecision(request, context));
  items.forEach((item, index) => {
    item.rank = index + 1;
    item.sortReason = getOperationalReason(item, index);
    item.businessRisk = getBusinessRisk(item);
    item.businessLoss = getBusinessLoss(item);
    item.scoreBreakdown = getScoreBreakdownText(item.scoreDetails);
    item.reasons = [
      item.sortReason,
      `Delay risk: ${item.businessRisk}`,
      `Business loss: ${item.businessLoss}`,
      ...item.reasons,
    ].slice(0, 6);
  });

  return {
    items,
    staffUsed: context.staffUsed,
    slotUsed: context.slotUsed,
    managerApprovalCount: context.managerApprovalCount,
    aiResolvedCount: context.aiResolvedCount,
  };
}

function makeDecision(request, context) {
  const approvalRequired = request.refundAmount > state.refundApprovalLimit;
  const slotsRemaining = Math.max(state.slotsLeft - context.slotUsed, 0);
  const staffRemaining = Math.max(state.staffAvailable - context.staffUsed, 0);
  const reasons = getBaseReasons(request, approvalRequired);
  let route = "AI resolve";
  let tone = "ai";
  let owner = "AI assistant";
  let nextAction = "Answer from knowledge base";
  let resourceImpact = "No staff or slot used";
  let customerMessage = "";
  let internalMessage = "No internal handoff needed.";
  let consumesStaff = false;
  let consumesSlot = false;

  if (approvalRequired) {
    route = "Manager approval";
    tone = "manager";
    owner = "Manager";
    nextAction = "Approve refund, then send confirmation";
    resourceImpact = `${moneyFormatter.format(request.refundAmount)} refund needs approval`;
    customerMessage = `Hi ${request.customer}, I am sorry you were charged twice. I found a possible duplicate charge for ${moneyFormatter.format(request.refundAmount)}. I am sending it for manager approval now and will update you as soon as the refund is approved.`;
    internalMessage = `Manager approval request: ${request.customer} reports a duplicate charge of ${moneyFormatter.format(request.refundAmount)}. Refund limit is ${moneyFormatter.format(state.refundApprovalLimit)}. Please approve refund or advise next step.`;
    context.managerApprovalCount += 1;
  } else if (request.type === "Urgent issue with review threat") {
    if (staffRemaining > 0) {
      consumesStaff = true;
      owner = nextStaffName(context.staffUsed);
      route = "Assign staff";
      tone = "staff";
      nextAction = "Call within 5 minutes and fix issue";
      resourceImpact = "Uses 1 staff member";
      customerMessage = `Hi ${request.customer}, I am sorry this has not been resolved yet. I am moving this to a staff member now because it is urgent. You will get a direct call within 5 minutes so we can fix the issue before it goes further.`;
      internalMessage = `${owner}: call ${request.customer} within 5 minutes. Treat as reputation risk. Apologize, identify the failure, solve what can be solved immediately, and offer service recovery if needed.`;
    } else {
      route = "Escalate queue";
      tone = "wait";
      owner = "Queue lead";
      nextAction = "Send holding response and page staff";
      resourceImpact = "No staff free";
      customerMessage = `Hi ${request.customer}, I am sorry this is still unresolved. I have marked it urgent and a team member will contact you as soon as one is free.`;
      internalMessage = `Urgent queue alert: ${request.customer} threatened a bad review. No staff are free. Page the next available staff member.`;
    }
  } else if (request.type === "VIP booking canceled") {
    if (staffRemaining > 0) {
      consumesStaff = true;
      consumesSlot = slotsRemaining > 0;
      owner = nextStaffName(context.staffUsed);
      route = "Assign staff";
      tone = "staff";
      nextAction = consumesSlot ? "Call VIP and rebook into protected slot" : "Call VIP and offer priority waitlist";
      resourceImpact = consumesSlot ? "Uses 1 staff member and 1 slot" : "Uses 1 staff member, no slots left";
      customerMessage = `Hi ${request.customer}, I am sorry your booking was canceled. You are on our VIP list, so a staff member is handling this personally. We will call you now to restore the booking or offer the closest available option today.`;
      internalMessage = `${owner}: VIP recovery needed for ${request.customer}. Check VIP list, apologize, protect one available slot if possible, and confirm the new booking by phone.`;
    } else {
      route = "Escalate queue";
      tone = "wait";
      owner = "Queue lead";
      nextAction = "Send apology and hold VIP priority";
      resourceImpact = "No staff free";
      customerMessage = `Hi ${request.customer}, I am sorry your VIP booking was canceled. I have marked this as VIP priority and will have the next available staff member contact you.`;
      internalMessage = `VIP queue alert: ${request.customer} needs recovery. No staff are free. Keep first available slot protected if possible.`;
    }
  } else if (request.type === "New customer booking") {
    if (slotsRemaining > 0 && state.knowledgeBaseAvailable && request.aiConfidence >= 4) {
      consumesSlot = true;
      route = "AI resolve";
      tone = "ai";
      owner = "AI booking assistant";
      nextAction = "Offer earliest slot and collect confirmation";
      resourceImpact = "Uses 1 appointment slot";
      customerMessage = `Hi ${request.customer}, yes, we still have availability today. The earliest slot can be reserved now. Please reply CONFIRM and share your phone number so I can complete the booking.`;
      internalMessage = `Booking automation: hold the earliest available slot for ${request.customer} until confirmation timeout. No staff action needed unless the customer asks for a custom request.`;
      context.aiResolvedCount += 1;
    } else if (slotsRemaining > 0 && staffRemaining > 0) {
      consumesStaff = true;
      consumesSlot = true;
      owner = nextStaffName(context.staffUsed);
      route = "Assign staff";
      tone = "staff";
      nextAction = "Confirm earliest slot manually";
      resourceImpact = "Uses 1 staff member and 1 slot";
      customerMessage = `Hi ${request.customer}, we have availability today. A staff member will confirm the earliest slot with you now.`;
      internalMessage = `${owner}: confirm earliest available slot with ${request.customer}.`;
    } else {
      route = "AI waitlist";
      tone = "wait";
      owner = "AI booking assistant";
      nextAction = "Offer waitlist or next available day";
      resourceImpact = "No slot available";
      customerMessage = `Hi ${request.customer}, today's slots are currently full. I can add you to the waitlist or offer the next available appointment.`;
      internalMessage = `No internal handoff. Add ${request.customer} to today's waitlist if they agree.`;
    }
  } else if (request.type === "Pricing question") {
    if (state.knowledgeBaseAvailable && request.aiConfidence >= 4) {
      route = "AI resolve";
      tone = "ai";
      owner = "AI assistant";
      nextAction = "Answer using knowledge base";
      resourceImpact = "No staff or slot used";
      customerMessage = `Hi ${request.customer}, our standard appointment price and inclusions are listed in the pricing guide. The standard appointment includes the core service, confirmation, and basic follow-up. Would you like me to send the available times for today?`;
      internalMessage = "No internal handoff needed. AI answered from the knowledge base.";
      context.aiResolvedCount += 1;
    } else {
      consumesStaff = staffRemaining > 0;
      owner = consumesStaff ? nextStaffName(context.staffUsed) : "Queue lead";
      route = consumesStaff ? "Assign staff" : "Escalate queue";
      tone = consumesStaff ? "staff" : "wait";
      nextAction = "Verify pricing answer";
      resourceImpact = consumesStaff ? "Uses 1 staff member" : "No staff free";
      customerMessage = `Hi ${request.customer}, I am checking the latest pricing and will send the confirmed details shortly.`;
      internalMessage = `${owner}: verify current pricing because knowledge base confidence is low or unavailable.`;
    }
  }

  if (consumesStaff) context.staffUsed += 1;
  if (consumesSlot) context.slotUsed += 1;

  return {
    ...request,
    route,
    tone,
    owner,
    nextAction,
    resourceImpact,
    priorityLabel: getPriorityLabel(request.score),
    customerMessage,
    internalMessage,
    reasons: completeReasons(reasons, request, route, owner, approvalRequired, consumesStaff, consumesSlot),
    color: getToneColor(tone),
  };
}

function getPriorityScore(request) {
  const approvalRequired = request.refundAmount > state.refundApprovalLimit;
  const typePriority = getTypePriority(request.type);
  const slotPressure = getSlotPressure(request);
  const aiContainment =
    state.knowledgeBaseAvailable &&
    request.aiConfidence >= 4 &&
    request.emotion <= 2 &&
    request.reputation <= 2
      ? -8
      : 0;

  const components = [
    {
      label: "Base queue weight",
      points: 12,
      detail: "baseline service priority",
    },
    {
      label: "Urgency",
      points: scaleFive(request.urgency) * 24,
      detail: `${request.urgency}/5 urgency`,
    },
    {
      label: "Customer emotion",
      points: scaleFive(request.emotion) * 18,
      detail: `${request.emotion}/5 emotion`,
    },
    {
      label: "Reputation risk",
      points: scaleFive(request.reputation) * 24,
      detail: `${request.reputation}/5 reputation risk`,
    },
    {
      label: "Request type",
      points: typePriority,
      detail: request.type,
    },
    {
      label: "VIP priority",
      points: request.vip && state.vipListAvailable ? 10 : 0,
      detail: request.vip && state.vipListAvailable ? "VIP list match" : "no VIP priority boost",
    },
    {
      label: "Manager approval",
      points: approvalRequired ? 8 : 0,
      detail: approvalRequired ? "refund is above approval limit" : "no approval needed",
    },
    {
      label: "Slot pressure",
      points: slotPressure,
      detail: request.needsSlot ? `${state.slotsLeft} slots left today` : "does not need a slot",
    },
    {
      label: "AI containment",
      points: aiContainment,
      detail: aiContainment < 0 ? "safe automation lowers manual priority" : "no automation discount",
    },
  ];

  const total = components.reduce((sum, component) => sum + component.points, 0);
  const score = Math.min(Math.max(total, 1), 100);

  return {
    score: roundScore(score),
    components: components.map((component) => ({
      ...component,
      points: roundScore(component.points),
    })),
  };
}

function getTypePriority(type) {
  const priorities = {
    "Urgent issue with review threat": 16,
    "Double charge complaint": 13,
    "VIP booking canceled": 12,
    "New customer booking": 5,
    "Pricing question": 0,
  };

  return priorities[type] || 4;
}

function getSlotPressure(request) {
  if (!request.needsSlot) return 0;
  if (state.slotsLeft <= 0) return 8;
  if (state.slotsLeft <= 1) return 7;
  if (state.slotsLeft <= 3) return 4;
  return 2;
}

function getOperationalReason(item, index) {
  const impact = getScenarioImpact(item);
  const drivers = getTopScoreDrivers(item.scoreDetails);
  const rankContext = getRankContext(item, index);

  return `${rankContext} Score ${formatScore(item.score)} comes from ${drivers}. ${impact.importance}`;
}

function getRankContext(item, index) {
  if (index === 0) {
    return "Handle first because this is the request most likely to create immediate business damage if it waits.";
  }

  if (item.route === "AI resolve") {
    return `Placed #${index + 1} because it is important but can be handled without taking a staff member away from higher-risk customers.`;
  }

  if (item.route === "Manager approval") {
    return `Placed #${index + 1} because it needs approval before money can move, but it does not require using an appointment slot.`;
  }

  if (item.type === "VIP booking canceled") {
    return `Placed #${index + 1} because it needs human recovery, but the public review threat and payment complaint create faster damage.`;
  }

  return `Placed #${index + 1} because the business impact is lower or easier to contain than the higher-damage requests.`;
}

function getScenarioImpact(item) {
  const scenarioImpacts = {
    "Urgent issue with review threat": {
      importance:
        "It should be handled before the others because the customer is already angry, the issue is urgent, and the threat of a bad review can become public damage within minutes.",
      risk:
        "The customer may post the bad review, call again more upset, or force staff into damage control instead of normal service.",
      loss:
        "Public reputation, future bookings from customers who read the review, staff time spent on recovery, and possible goodwill compensation.",
    },
    "Double charge complaint": {
      importance:
        "It scores high because a duplicate charge is a money and trust problem. The customer is angry, but a manager approval gate means the next correct action is approval, not normal staff assignment.",
      risk:
        "The customer may open a bank dispute, request a chargeback, complain publicly, or lose confidence in the business payment process.",
      loss:
        "Chargeback fees, refund delay cost, payment processor risk, customer trust, repeat business, and extra manager time later.",
    },
    "VIP booking canceled": {
      importance:
        "It is high priority because a canceled VIP booking can damage a valuable relationship. It needs personal handling and may need one of the few remaining appointment slots protected.",
      risk:
        "The VIP may feel ignored, book with a competitor, or tell other high-value customers that the business is unreliable.",
      loss:
        "Repeat VIP revenue, referrals, premium customer trust, and one of today's remaining slots if it is not protected quickly.",
    },
    "New customer booking": {
      importance:
        "It matters because it can turn into same-day revenue, but the customer is calm and AI has high confidence, so it should be automated instead of taking scarce staff capacity.",
      risk:
        "The earliest slot may be taken or the new customer may book somewhere else.",
      loss:
        "One new booking, first-time customer conversion, and the chance to fill today's remaining capacity.",
    },
    "Pricing question": {
      importance:
        "It scores low because it is simple, low emotion, low reputation risk, and the knowledge base can answer it accurately without staff involvement.",
      risk:
        "The lead may cool down, but there is no immediate service failure, refund exposure, VIP recovery, or review threat.",
      loss:
        "A small sales opportunity or slower conversion, but the business protects higher-risk customers by not using staff here first.",
    },
  };

  return (
    scenarioImpacts[item.type] || {
      importance: "It is ranked by urgency, customer emotion, reputation risk, required approval, slot pressure, and whether AI can resolve it.",
      risk: "Customer satisfaction may drop and the request may need more manual work later.",
      loss: "Customer trust, staff time, and missed revenue.",
    }
  );
}

function getBusinessRisk(item) {
  return getScenarioImpact(item).risk;
}

function getBusinessLoss(item) {
  return getScenarioImpact(item).loss;
}

function getTopScoreDrivers(scoreDetails) {
  const positiveDrivers = scoreDetails.components
    .filter((component) => component.points > 0 && component.label !== "Base queue weight")
    .sort((a, b) => b.points - a.points)
    .slice(0, 3)
    .map((component) => `${component.label} ${formatSigned(component.points)} (${component.detail})`);
  const penalties = scoreDetails.components
    .filter((component) => component.points < 0)
    .map((component) => `${component.label} ${formatSigned(component.points)}`);

  return [...positiveDrivers, ...penalties].join(", ");
}

function getScoreBreakdownText(scoreDetails) {
  const componentText = scoreDetails.components
    .map((component) => `${component.label} ${formatSigned(component.points)}`)
    .join("; ");
  return `Exact score formula: ${componentText}. Total = ${formatScore(scoreDetails.score)}`;
}

function getRouteSortExplanation(item) {
  if (item.route === "AI resolve") {
    return "It can be resolved by AI, so it does not compete for the two available staff members.";
  }

  if (item.route === "Manager approval") {
    return "It is routed to the manager because the refund amount crosses the approval limit.";
  }

  if (item.route === "Assign staff") {
    return `It consumes staff capacity because ${item.owner} must handle it directly.`;
  }

  return "It is held or escalated because the needed resource is not currently available.";
}

function getBaseReasons(request, approvalRequired) {
  const reasons = [];

  if (request.urgency >= 4) reasons.push("Urgency is high, so it should be handled before routine work.");
  if (request.emotion >= 4) reasons.push("Customer emotion is high, so a generic answer may increase frustration.");
  if (request.reputation >= 4) reasons.push("Reputation risk is high, especially because the customer may complain publicly.");
  if (request.vip && state.vipListAvailable) reasons.push("VIP list is available and confirms this customer needs priority recovery.");
  if (request.needsSlot) reasons.push(`${state.slotsLeft} appointment slots are left today, so slot requests need controlled allocation.`);
  if (approvalRequired) reasons.push(`Refund is above ${moneyFormatter.format(state.refundApprovalLimit)}, so manager approval is required.`);
  if (state.knowledgeBaseAvailable && request.aiConfidence >= 4) reasons.push("Knowledge base is available and AI confidence is high.");

  return reasons;
}

function completeReasons(reasons, request, route, owner, approvalRequired, consumesStaff, consumesSlot) {
  const output = [...reasons];

  if (route === "AI resolve") {
    output.push("AI can resolve this without consuming the limited staff capacity.");
  }

  if (consumesStaff) {
    output.push(`${owner} is assigned because only ${state.staffAvailable} staff members are available.`);
  }

  if (consumesSlot) {
    output.push("One appointment slot is reserved because the request needs a same-day booking path.");
  }

  if (approvalRequired) {
    output.push("AI should acknowledge and collect details, but it should not approve the refund itself.");
  }

  if (request.type === "Pricing question") {
    output.push("Pricing questions are low urgency and safe for knowledge base automation.");
  }

  return [...new Set(output)].slice(0, 5);
}

function getPriorityLabel(score) {
  if (score >= 90) return "Critical";
  if (score >= 75) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

function getAiConfidenceLabel(value) {
  if (value >= 5) return "Very high";
  if (value >= 4) return "High";
  if (value >= 3) return "Medium";
  if (value >= 2) return "Low";
  return "Very low";
}

function getToneColor(tone) {
  if (tone === "ai") return "var(--green)";
  if (tone === "staff") return "var(--blue)";
  if (tone === "manager") return "var(--amber)";
  return "var(--red)";
}

function nextStaffName(index) {
  return staffNames[index] || `Staff ${index + 1}`;
}

function getSelectedRequest() {
  const selected = state.requests.find((request) => request.id === state.selectedId);
  return selected || state.requests[0];
}

function copyPlan() {
  const plan = buildPlan();
  const lines = [
    "Service triage decision plan",
    `Staff available: ${state.staffAvailable}`,
    `Slots left today: ${state.slotsLeft}`,
    `Refund approval limit: ${moneyFormatter.format(state.refundApprovalLimit)}`,
    "",
    ...plan.items.map((item, index) => {
      return `${index + 1}. ${item.title} - ${item.route} - ${item.owner} - ${item.nextAction} - score ${formatScore(item.score)}\nWhy: ${item.sortReason}\nIf delayed: ${item.businessRisk}\nBusiness loss: ${item.businessLoss}`;
    }),
  ];

  copyText(lines.join("\n"), "Decision plan copied.");
}

function copySelectedMessage() {
  const plan = buildPlan();
  const selected = plan.items.find((item) => item.id === state.selectedId) || plan.items[0];
  const text = [
    "Customer response:",
    selected.customerMessage,
    "",
    "Internal handoff:",
    selected.internalMessage,
  ].join("\n");

  copyText(text, "Messages copied.");
}

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    showToast(successMessage);
  }
}

function showToast(message) {
  clearTimeout(toastTimeout);
  fields.toast.textContent = message;
  fields.toast.classList.add("visible");
  toastTimeout = window.setTimeout(() => {
    fields.toast.classList.remove("visible");
  }, 2200);
}

function clampNumber(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(Math.max(number, min), max);
}

function scaleFive(value) {
  return (clampNumber(value, 1, 5) - 1) / 4;
}

function roundScore(value) {
  return Math.round(value * 10) / 10;
}

function formatScore(value) {
  return Number(value).toFixed(1);
}

function formatSigned(value) {
  const rounded = formatScore(value);
  return value > 0 ? `+${rounded}` : rounded;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

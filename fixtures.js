window.VDS_FIXTURES = {
 "control": {
  "type": "line",
  "insight_type": "xmr",
  "title": "New ACV by close",
  "unit": "usd",
  "metric": "new_acv_usd_by_close",
  "band": [
   481649.7921550004,
   6051361.771595
  ],
  "source": "s1.B4",
  "pivot": {
   "base_plan_id": "plan_f2567fca1812",
   "exact": true,
   "spec": {
    "metrics": [
     "new_acv_usd_by_close"
    ],
    "rows": "segment",
    "time_columns": true,
    "totals": true,
    "version": 2,
    "time": {
     "grain": "monthly",
     "start": "2025-11-01",
     "end": "2026-10-31"
    }
   }
  },
  "points": [
   {
    "x": "Nov 25",
    "y": 3384565.45,
    "shown": "$3.38M"
   },
   {
    "x": "Dec 25",
    "y": 4381351.44,
    "shown": "$4.38M",
    "lo": 832938,
    "hi": 4381731,
    "mean": 2607334,
    "near_lo": 1720136,
    "near_hi": 3494532,
    "jump": 996786,
    "jump_hi": 2179973,
    "jump_mean": 667066
   },
   {
    "x": "Jan 26",
    "y": 2512810.37,
    "shown": "$2.51M",
    "lo": 940193,
    "hi": 4781337,
    "mean": 2860765,
    "near_lo": 1900479,
    "near_hi": 3821051,
    "jump": 1868541,
    "jump_hi": 2359560,
    "jump_mean": 722020
   },
   {
    "x": "Feb 26",
    "y": 3867668.94,
    "shown": "$3.87M",
    "lo": 461020,
    "hi": 5173521,
    "mean": 2817271,
    "near_lo": 1639146,
    "near_hi": 3995396,
    "jump": 1354859,
    "jump_hi": 2894822,
    "jump_mean": 885808
   },
   {
    "x": "Mar 26",
    "y": 5317917.93,
    "shown": "$5.32M",
    "lo": 421772,
    "hi": 5446191,
    "mean": 2933982,
    "near_lo": 1677877,
    "near_hi": 4190087,
    "jump": 1450249,
    "jump_hi": 3086429,
    "jump_mean": 944440
   },
   {
    "x": "Apr 26",
    "y": 2801469.55,
    "shown": "$2.80M",
    "lo": 510671,
    "hi": 5834080,
    "mean": 3172375,
    "near_lo": 1841523,
    "near_hi": 4503228,
    "jump": 2516448,
    "jump_hi": 3270094,
    "jump_mean": 1000641
   },
   {
    "x": "May 26",
    "y": 2841449.3,
    "shown": "$2.84M",
    "lo": 73747,
    "hi": 6203566,
    "mean": 3138657,
    "near_lo": 1606202,
    "near_hi": 4671111,
    "jump": 39980,
    "jump_hi": 3765460,
    "jump_mean": 1152221
   },
   {
    "x": "Jun 26",
    "y": 3270103.97,
    "shown": "$3.27M",
    "lo": 317940,
    "hi": 5909838,
    "mean": 3113889,
    "near_lo": 1715915,
    "near_hi": 4511864,
    "jump": 428655,
    "jump_hi": 3435023,
    "jump_mean": 1051109
   },
   {
    "x": "Jul 26",
    "y": 5057384.44,
    "shown": "$5.06M",
    "lo": 467934,
    "hi": 5783877,
    "mean": 3125906,
    "near_lo": 1796920,
    "near_hi": 4454892,
    "jump": 1787280,
    "jump_hi": 3265508,
    "jump_mean": 999237
   },
   {
    "x": "Aug 26",
    "y": 3438492.46,
    "shown": "$3.44M",
    "lo": 444651,
    "hi": 6083086,
    "mean": 3263869,
    "near_lo": 1854260,
    "near_hi": 4673477,
    "jump": 1618892,
    "jump_hi": 3463610,
    "jump_mean": 1059856
   },
   {
    "x": "Sep 26",
    "y": 3131439.18,
    "shown": "$3.13M",
    "lo": 350076,
    "hi": 6200944,
    "mean": 3275510,
    "near_lo": 1812793,
    "near_hi": 4738227,
    "jump": 307053,
    "jump_hi": 3594105,
    "jump_mean": 1099787
   },
   {
    "x": "Oct 26",
    "y": 255888.14,
    "shown": "$255.9K",
    "status": "below",
    "signal": "rule 1",
    "lo": 481650,
    "hi": 6051362,
    "mean": 3266506,
    "near_lo": 1874078,
    "near_hi": 4658934,
    "jump": 2875551,
    "jump_hi": 3421395,
    "jump_mean": 1046938
   }
  ],
  "schema": "vedha.chart/2",
  "kind": "control",
  "from_zero": false,
  "center": 3266506,
  "emphasis": "Oct 26",
  "legend": "shaded: its normal range, from the periods before each one \u00b7 dotted: its near-limit lines \u00b7 red: outside its limits (rule 1)",
  "role": "goal"
 },
 "lines": {
  "schema": "vedha.chart/2",
  "kind": "lines",
  "title": "New ACV by close, by segment",
  "unit": "usd",
  "from_zero": false,
  "focus": "smb",
  "legend": "shaded: the focus slice's normal range",
  "limits_from": "engine",
  "series": [
   {
    "name": "Enterprise",
    "member": "enterprise",
    "points": [
     {
      "x": "Aug 26",
      "y": 1170000.0,
      "shown": "$1.17M"
     },
     {
      "x": "Sep 26",
      "y": 2120000.0,
      "shown": "$2.12M"
     },
     {
      "x": "Oct 26",
      "y": 1600000.0,
      "shown": "$1.60M"
     }
    ]
   },
   {
    "name": "SMB",
    "member": "smb",
    "points": [
     {
      "x": "Aug 26",
      "y": 480000.0,
      "shown": "$0.48M",
      "lo": 300000.0,
      "hi": 1100000.0
     },
     {
      "x": "Sep 26",
      "y": 430000.0,
      "shown": "$0.43M",
      "lo": 300000.0,
      "hi": 1100000.0
     },
     {
      "x": "Oct 26",
      "y": 140000.0,
      "shown": "$0.14M",
      "lo": 300000.0,
      "hi": 1100000.0
     }
    ]
   }
  ],
  "pivot": {
   "base_plan_id": "plan_f2567fca1812",
   "exact": true,
   "spec": {
    "metrics": [
     "new_acv_usd_by_close"
    ],
    "rows": "segment",
    "time_columns": true,
    "totals": true,
    "version": 2,
    "time": {
     "grain": "monthly",
     "start": "2025-11-01",
     "end": "2026-10-31"
    }
   }
  }
 },
 "settling": {
  "type": "line",
  "title": "Win rate",
  "metric": "win_rate",
  "band": [
   0.1,
   0.3
  ],
  "points": [
   {
    "x": "Aug 26",
    "y": 0.21,
    "shown": "21%"
   },
   {
    "x": "Sep 26",
    "y": 0.2,
    "shown": "20%"
   },
   {
    "x": "Oct 26",
    "y": 0.05,
    "shown": "5%",
    "status": "below",
    "maturity": "in_flight"
   }
  ],
  "schema": "vedha.chart/2",
  "kind": "control",
  "unit": "percent",
  "from_zero": false,
  "center": null,
  "emphasis": "Oct 26",
  "legend": "shaded: its normal range \u00b7 red: outside it \u00b7 hollow: still settling"
 },
 "line": {
  "type": "line",
  "title": "Billed amount",
  "unit": "usd",
  "points": [
   {
    "x": "Aug 26",
    "y": 7200000.0,
    "shown": "$7.20M"
   },
   {
    "x": "Sep 26",
    "y": 7900000.0,
    "shown": "$7.90M"
   },
   {
    "x": "Oct 26",
    "y": 7600000.0,
    "shown": "$7.60M"
   }
  ],
  "table": {
   "columns": [
    {
     "key": "period",
     "label": "Period",
     "align": "left"
    },
    {
     "key": "value",
     "label": "Value",
     "align": "right"
    },
    {
     "key": "change",
     "label": "Change vs prior",
     "align": "right"
    }
   ],
   "rows": [
    {
     "cells": {
      "period": "Oct 26",
      "value": "$7.60M",
      "change": "-300000.0 \u00b7 -4%"
     },
     "flag": null,
     "signal": null,
     "tone": null
    },
    {
     "cells": {
      "period": "Sep 26",
      "value": "$7.90M",
      "change": "+700000.0 \u00b7 +10%"
     },
     "flag": null,
     "signal": null,
     "tone": null
    },
    {
     "cells": {
      "period": "Aug 26",
      "value": "$7.20M",
      "change": ""
     },
     "flag": null,
     "signal": null,
     "tone": null
    }
   ],
   "total": null,
   "note": null
  },
  "schema": "vedha.chart/2",
  "kind": "line",
  "from_zero": false,
  "center": null,
  "emphasis": "Oct 26",
  "legend": null
 },
 "bars": {
  "type": "bars",
  "insight_type": "decomposition",
  "title": "New ACV by segment",
  "metric": "new_acv_usd",
  "source": "s1.E3",
  "points": [
   {
    "x": "Enterprise",
    "y": -248900,
    "shown": "-$248.9K",
    "status": "below"
   },
   {
    "x": "Mid-market",
    "y": 61000,
    "shown": "$61.0K"
   },
   {
    "x": "SMB",
    "y": 28900,
    "shown": "$28.9K"
   }
  ],
  "more": 2,
  "table": {
   "columns": [
    {
     "key": "name",
     "label": "Member",
     "align": "left"
    },
    {
     "key": "value",
     "label": "Value",
     "align": "right"
    }
   ],
   "rows": [
    {
     "cells": {
      "name": "Enterprise",
      "value": "-$248.9K"
     },
     "flag": "below",
     "tone": null
    },
    {
     "cells": {
      "name": "Mid-market",
      "value": "$61.0K"
     },
     "flag": null,
     "tone": null
    },
    {
     "cells": {
      "name": "SMB",
      "value": "$28.9K"
     },
     "flag": null,
     "tone": null
    }
   ],
   "total": null,
   "note": "The 3 largest of 5; the rest, and so the total, are not shown."
  },
  "schema": "vedha.chart/2",
  "kind": "bars",
  "unit": "usd",
  "from_zero": true,
  "center": null,
  "emphasis": null,
  "legend": "and 2 more not shown"
 },
 "funnel": {
  "type": "bars",
  "insight_type": "funnel",
  "title": "Lead to cash, stage by stage",
  "unit": "count",
  "points": [
   {
    "x": "Lead",
    "y": 220,
    "shown": "220"
   },
   {
    "x": "Qualified",
    "y": 126,
    "shown": "126 \u00b7 57% of the stage before"
   },
   {
    "x": "Quoted",
    "y": 105,
    "shown": "105 \u00b7 83% of the stage before"
   },
   {
    "x": "Won",
    "y": 31,
    "shown": "31 \u00b7 30% of the stage before"
   }
  ],
  "table": {
   "columns": [
    {
     "key": "stage",
     "label": "Stage",
     "align": "left"
    },
    {
     "key": "reached",
     "label": "Reached",
     "align": "right"
    },
    {
     "key": "conversion",
     "label": "Of the stage before",
     "align": "right"
    },
    {
     "key": "dropped",
     "label": "Dropped out",
     "align": "right"
    }
   ],
   "rows": [
    {
     "cells": {
      "stage": "Lead",
      "reached": "220",
      "conversion": "",
      "dropped": ""
     },
     "flag": null,
     "tone": null
    },
    {
     "cells": {
      "stage": "Qualified",
      "reached": "126",
      "conversion": "",
      "dropped": "94"
     },
     "flag": null,
     "tone": null
    },
    {
     "cells": {
      "stage": "Quoted",
      "reached": "105",
      "conversion": "",
      "dropped": "21"
     },
     "flag": null,
     "tone": null
    },
    {
     "cells": {
      "stage": "Won",
      "reached": "31",
      "conversion": "",
      "dropped": "74"
     },
     "flag": null,
     "tone": null
    }
   ],
   "total": null,
   "note": null
  },
  "schema": "vedha.chart/2",
  "kind": "funnel",
  "from_zero": true,
  "center": null,
  "emphasis": null,
  "legend": null
 },
 "inexact": {
  "type": "bars",
  "insight_type": "decomposition",
  "title": "New ACV by segment",
  "metric": "new_acv_usd",
  "source": "s1.E3",
  "points": [
   {
    "x": "Enterprise",
    "y": -248900,
    "shown": "-$248.9K",
    "status": "below"
   },
   {
    "x": "Mid-market",
    "y": 61000,
    "shown": "$61.0K"
   },
   {
    "x": "SMB",
    "y": 28900,
    "shown": "$28.9K"
   }
  ],
  "more": 2,
  "table": {
   "columns": [
    {
     "key": "name",
     "label": "Member",
     "align": "left"
    },
    {
     "key": "value",
     "label": "Value",
     "align": "right"
    }
   ],
   "rows": [
    {
     "cells": {
      "name": "Enterprise",
      "value": "-$248.9K"
     },
     "flag": "below",
     "tone": null
    },
    {
     "cells": {
      "name": "Mid-market",
      "value": "$61.0K"
     },
     "flag": null,
     "tone": null
    },
    {
     "cells": {
      "name": "SMB",
      "value": "$28.9K"
     },
     "flag": null,
     "tone": null
    }
   ],
   "total": null,
   "note": "The 3 largest of 5; the rest, and so the total, are not shown."
  },
  "schema": "vedha.chart/2",
  "kind": "bars",
  "unit": "usd",
  "from_zero": true,
  "center": null,
  "emphasis": null,
  "legend": "and 2 more not shown",
  "pivot": {
   "base_plan_id": "plan_f2567fca1812",
   "exact": false,
   "spec": {
    "metrics": [
     "new_acv_usd_by_close"
    ],
    "rows": "segment",
    "time_columns": true,
    "totals": true,
    "version": 2,
    "time": {
     "grain": "monthly",
     "start": "2025-11-01",
     "end": "2026-10-31"
    }
   }
  }
 },
 "unknown": {
  "schema": "vedha.chart/2",
  "kind": "radar",
  "title": "A kind the page does not know",
  "points": [
   {
    "x": "Oct 26",
    "y": 1,
    "shown": "1"
   }
  ]
 },
 "empty": {
  "type": "line",
  "title": "Win rate",
  "metric": "win_rate",
  "band": [
   0.1,
   0.3
  ],
  "points": [],
  "schema": "vedha.chart/2",
  "kind": "control",
  "unit": "percent",
  "from_zero": false,
  "center": null,
  "emphasis": "Oct 26",
  "legend": "shaded: its normal range \u00b7 red: outside it \u00b7 hollow: still settling"
 },
 "pivot_view": {
  "spec": {
   "metrics": [
    "outstanding_ar_usd"
   ],
   "rows": "segment / region",
   "columns": "overdue_bucket",
   "time_columns": false,
   "time": {
    "grain": "monthly",
    "start": "2026-09-01",
    "end": "2026-09-30"
   },
   "filters": [],
   "totals": true,
   "include_parts": false,
   "format": "heatmap",
   "version": 2
  },
  "view": {
   "kind": "pivot",
   "version": 2,
   "expression": "(segment / region) \u00d7 overdue_bucket",
   "grain": "monthly",
   "spec": {
    "rows": "segment / region",
    "columns": "overdue_bucket",
    "format": "heatmap"
   },
   "metrics": [
    {
     "id": "outstanding_ar_usd",
     "label": "Outstanding AR",
     "unit": "$"
    }
   ],
   "rows": {
    "dims": [
     "segment",
     "region"
    ],
    "nodes": [
     {
      "id": "total",
      "parent": null,
      "level": 0,
      "dim": null,
      "member": null,
      "label": "Total",
      "subtotal": true,
      "values": [
       12809701.250000002,
       423251.65,
       4711.53,
       0.0,
       0.0,
       13237664.43
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=enterprise",
      "parent": "total",
      "level": 1,
      "dim": "segment",
      "member": "enterprise",
      "label": "Enterprise",
      "subtotal": true,
      "values": [
       9242390.540000001,
       188997.34,
       0.0,
       null,
       null,
       9431387.879999999
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=enterprise/region=USA",
      "parent": "segment=enterprise",
      "level": 2,
      "dim": "region",
      "member": "USA",
      "label": "United States",
      "subtotal": false,
      "values": [
       5165128.919999999,
       7387.18,
       0.0,
       null,
       null,
       5172516.1000000015
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=enterprise/region=IND",
      "parent": "segment=enterprise",
      "level": 2,
      "dim": "region",
      "member": "IND",
      "label": "India",
      "subtotal": false,
      "values": [
       2099358.85,
       0.0,
       0.0,
       null,
       null,
       2099358.85
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=enterprise/region=UK",
      "parent": "segment=enterprise",
      "level": 2,
      "dim": "region",
      "member": "UK",
      "label": "United Kingdom",
      "subtotal": false,
      "values": [
       1486223.69,
       0.0,
       null,
       null,
       null,
       1486223.69
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=enterprise/region=AUS",
      "parent": "segment=enterprise",
      "level": 2,
      "dim": "region",
      "member": "AUS",
      "label": "Australia",
      "subtotal": false,
      "values": [
       491679.07999999996,
       181610.16,
       null,
       null,
       null,
       673289.24
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=mid_market",
      "parent": "total",
      "level": 1,
      "dim": "segment",
      "member": "mid_market",
      "label": "Mid-market",
      "subtotal": true,
      "values": [
       3030577.9699999997,
       161228.58,
       0.0,
       0.0,
       0.0,
       3191806.5499999993
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=mid_market/region=USA",
      "parent": "segment=mid_market",
      "level": 2,
      "dim": "region",
      "member": "USA",
      "label": "United States",
      "subtotal": false,
      "values": [
       1503871.8200000003,
       119730.78,
       0.0,
       null,
       0.0,
       1623602.6
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=mid_market/region=IND",
      "parent": "segment=mid_market",
      "level": 2,
      "dim": "region",
      "member": "IND",
      "label": "India",
      "subtotal": false,
      "values": [
       726690.2099999995,
       0.0,
       null,
       null,
       0.0,
       726690.2100000002
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=mid_market/region=AUS",
      "parent": "segment=mid_market",
      "level": 2,
      "dim": "region",
      "member": "AUS",
      "label": "Australia",
      "subtotal": false,
      "values": [
       399066.59,
       41497.8,
       null,
       null,
       0.0,
       440564.39
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=mid_market/region=UK",
      "parent": "segment=mid_market",
      "level": 2,
      "dim": "region",
      "member": "UK",
      "label": "United Kingdom",
      "subtotal": false,
      "values": [
       400949.35,
       0.0,
       0.0,
       0.0,
       0.0,
       400949.3499999999
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=smb",
      "parent": "total",
      "level": 1,
      "dim": "segment",
      "member": "smb",
      "label": "SMB",
      "subtotal": true,
      "values": [
       536732.7399999998,
       73025.73000000001,
       4711.530000000001,
       null,
       0.0,
       614470.0
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=smb/region=USA",
      "parent": "segment=smb",
      "level": 2,
      "dim": "region",
      "member": "USA",
      "label": "United States",
      "subtotal": false,
      "values": [
       322355.0199999999,
       34773.06,
       1588.85,
       null,
       0.0,
       358716.93000000005
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=smb/region=IND",
      "parent": "segment=smb",
      "level": 2,
      "dim": "region",
      "member": "IND",
      "label": "India",
      "subtotal": false,
      "values": [
       110609.59999999999,
       23578.71,
       2715.52,
       null,
       0.0,
       136903.83
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=smb/region=UK",
      "parent": "segment=smb",
      "level": 2,
      "dim": "region",
      "member": "UK",
      "label": "United Kingdom",
      "subtotal": false,
      "values": [
       59257.57,
       12921.25,
       407.16,
       null,
       0.0,
       72585.97999999998
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     },
     {
      "id": "segment=smb/region=AUS",
      "parent": "segment=smb",
      "level": 2,
      "dim": "region",
      "member": "AUS",
      "label": "Australia",
      "subtotal": false,
      "values": [
       44510.55,
       1752.71,
       0.0,
       null,
       0.0,
       46263.259999999995
      ],
      "final": [
       true,
       true,
       true,
       true,
       true,
       true
      ],
      "heading_only": false
     }
    ]
   },
   "columns": {
    "dims": [
     "overdue_bucket"
    ],
    "leaves": [
     {
      "members": [
       [
        "overdue_bucket",
        "current"
       ]
      ],
      "period": null,
      "metric": "outstanding_ar_usd",
      "total": false,
      "subtotal": false
     },
     {
      "members": [
       [
        "overdue_bucket",
        "1-30"
       ]
      ],
      "period": null,
      "metric": "outstanding_ar_usd",
      "total": false,
      "subtotal": false
     },
     {
      "members": [
       [
        "overdue_bucket",
        "31-60"
       ]
      ],
      "period": null,
      "metric": "outstanding_ar_usd",
      "total": false,
      "subtotal": false
     },
     {
      "members": [
       [
        "overdue_bucket",
        "61-90"
       ]
      ],
      "period": null,
      "metric": "outstanding_ar_usd",
      "total": false,
      "subtotal": false
     },
     {
      "members": [
       [
        "overdue_bucket",
        ""
       ]
      ],
      "period": null,
      "metric": "outstanding_ar_usd",
      "total": false,
      "subtotal": false
     },
     {
      "members": [],
      "period": null,
      "metric": "outstanding_ar_usd",
      "total": true,
      "subtotal": false
     }
    ],
    "headers": [
     [
      {
       "dim": "overdue_bucket",
       "value": "current",
       "span": 1,
       "total": false
      },
      {
       "dim": "overdue_bucket",
       "value": "1-30",
       "span": 1,
       "total": false
      },
      {
       "dim": "overdue_bucket",
       "value": "31-60",
       "span": 1,
       "total": false
      },
      {
       "dim": "overdue_bucket",
       "value": "61-90",
       "span": 1,
       "total": false
      },
      {
       "dim": "overdue_bucket",
       "value": "",
       "span": 1,
       "total": false
      },
      {
       "dim": "overdue_bucket",
       "value": "Total",
       "span": 1,
       "total": true
      }
     ],
     [
      {
       "dim": "metric",
       "value": "outstanding_ar_usd",
       "span": 1,
       "total": false
      },
      {
       "dim": "metric",
       "value": "outstanding_ar_usd",
       "span": 1,
       "total": false
      },
      {
       "dim": "metric",
       "value": "outstanding_ar_usd",
       "span": 1,
       "total": false
      },
      {
       "dim": "metric",
       "value": "outstanding_ar_usd",
       "span": 1,
       "total": false
      },
      {
       "dim": "metric",
       "value": "outstanding_ar_usd",
       "span": 1,
       "total": false
      },
      {
       "dim": "metric",
       "value": "",
       "span": 1,
       "total": true
      }
     ]
    ]
   },
   "filters": null,
   "labels": {
    "segment": {
     "enterprise": "Enterprise",
     "mid_market": "Mid-market",
     "smb": "SMB"
    },
    "region": {
     "AUS": "Australia",
     "IND": "India",
     "UK": "United Kingdom",
     "USA": "United States"
    },
    "overdue_bucket": {
     "current": "Current",
     "1-30": "1\u201330 days",
     "31-60": "31\u201360 days",
     "61-90": "61\u201390 days",
     "90+": "90+ days"
    }
   },
   "paging": {
    "cap": 40,
    "capped": [],
    "listed": null
   },
   "meta": {
    "leaf_cells_only": true,
    "metrics": {
     "outstanding_ar_usd": {
      "min": 0.0,
      "max": 5165128.919999999,
      "avg": 322869.8641463414,
      "n": 41,
      "direction": null
     }
    }
   },
   "notes": [
    "3 totals are blank: the CI gave no number for them, and none is added up here",
    "19 cells are blank: the CI returned no number for them (blank is not zero)"
   ]
  }
 },
 "signals": {
  "type": "line",
  "insight_type": "xmr",
  "title": "Won deals by close week",
  "metric": "won_deal_count_by_close",
  "band": [
   6.674166666666666,
   12.659166666666666
  ],
  "source": "a.1",
  "points": [
   {
    "x": "1 Jun",
    "y": 10,
    "shown": "10"
   },
   {
    "x": "8 Jun",
    "y": 12,
    "shown": "12"
   },
   {
    "x": "15 Jun",
    "y": 9,
    "shown": "9"
   },
   {
    "x": "22 Jun",
    "y": 11,
    "shown": "11"
   },
   {
    "x": "29 Jun",
    "y": 13,
    "shown": "13"
   },
   {
    "x": "6 Jul",
    "y": 9,
    "shown": "9"
   },
   {
    "x": "13 Jul",
    "y": 10,
    "shown": "10",
    "lo": 3.7507,
    "hi": 17.5827,
    "mean": 10.6667,
    "near_lo": 7.2087,
    "near_hi": 14.1247,
    "jump": 1.0,
    "jump_hi": 8.4968,
    "jump_mean": 2.6
   },
   {
    "x": "20 Jul",
    "y": 11,
    "shown": "11",
    "lo": 4.3648,
    "hi": 16.7781,
    "mean": 10.5714,
    "near_lo": 7.4681,
    "near_hi": 13.6748,
    "jump": 1.0,
    "jump_hi": 7.6253,
    "jump_mean": 2.3333
   },
   {
    "x": "27 Jul",
    "y": 10,
    "shown": "10",
    "lo": 4.925,
    "hi": 16.325,
    "mean": 10.625,
    "near_lo": 7.775,
    "near_hi": 13.475,
    "jump": 1.0,
    "jump_hi": 7.0029,
    "jump_mean": 2.1429
   },
   {
    "x": "3 Aug",
    "y": 12,
    "shown": "12",
    "lo": 5.2356,
    "hi": 15.8756,
    "mean": 10.5556,
    "near_lo": 7.8956,
    "near_hi": 13.2156,
    "jump": 2.0,
    "jump_hi": 6.536,
    "jump_mean": 2.0
   },
   {
    "x": "10 Aug",
    "y": 15,
    "shown": "15",
    "lo": 5.38,
    "hi": 16.02,
    "mean": 10.7,
    "near_lo": 8.04,
    "near_hi": 13.36,
    "jump": 3.0,
    "jump_hi": 6.536,
    "jump_mean": 2.0
   },
   {
    "x": "17 Aug",
    "y": 16,
    "shown": "16",
    "lo": 5.5049,
    "hi": 16.6769,
    "mean": 11.0909,
    "near_lo": 8.2979,
    "near_hi": 13.8839,
    "jump": 1.0,
    "jump_hi": 6.8628,
    "jump_mean": 2.1
   },
   {
    "x": "24 Aug",
    "y": 12,
    "shown": "12",
    "lo": 6.18,
    "hi": 16.82,
    "mean": 11.5,
    "near_lo": 8.84,
    "near_hi": 14.16,
    "jump": 4.0,
    "jump_hi": 6.536,
    "jump_mean": 2.0
   },
   {
    "x": "31 Aug",
    "y": 15,
    "shown": "15",
    "status": "above",
    "signal": "rule 2",
    "lo": 5.7751,
    "hi": 17.3018,
    "mean": 11.5385,
    "near_lo": 8.6568,
    "near_hi": 14.4201,
    "jump": 3.0,
    "jump_hi": 7.0807,
    "jump_mean": 2.1667
   },
   {
    "x": "7 Sep",
    "y": 10,
    "shown": "10",
    "lo": 5.8519,
    "hi": 17.7196,
    "mean": 11.7857,
    "near_lo": 8.8188,
    "near_hi": 14.7526,
    "jump": 5.0,
    "jump_hi": 7.2902,
    "jump_mean": 2.2308
   },
   {
    "x": "14 Sep",
    "y": 22,
    "shown": "22",
    "status": "above",
    "signal": "rule 1",
    "lo": 5.2067,
    "hi": 18.1267,
    "mean": 11.6667,
    "near_lo": 8.4367,
    "near_hi": 14.8967,
    "jump": 12.0,
    "jump_hi": 7.9366,
    "jump_mean": 2.4286
   },
   {
    "x": "21 Sep",
    "y": 11,
    "shown": "11",
    "signal": "jump",
    "new_level": true,
    "lo": 4.1552,
    "hi": 20.4698,
    "mean": 12.3125,
    "near_lo": 8.2338,
    "near_hi": 16.3912,
    "jump": 11.0,
    "jump_hi": 10.0219,
    "jump_mean": 3.0667
   },
   {
    "x": "28 Sep",
    "y": 9,
    "shown": "9",
    "lo": 2.759,
    "hi": 21.7115,
    "mean": 12.2353,
    "near_lo": 7.4972,
    "near_hi": 16.9734,
    "jump": 2.0,
    "jump_hi": 11.6422,
    "jump_mean": 3.5625
   },
   {
    "x": "5 Oct",
    "y": 10,
    "shown": "10",
    "lo": 2.8238,
    "hi": 21.2873,
    "mean": 12.0556,
    "near_lo": 7.4397,
    "near_hi": 16.6714,
    "jump": 1.0,
    "jump_hi": 11.3419,
    "jump_mean": 3.4706
   },
   {
    "x": "12 Oct",
    "y": 9,
    "shown": "9",
    "lo": 3.0807,
    "hi": 20.814,
    "mean": 11.9474,
    "near_lo": 7.514,
    "near_hi": 16.3807,
    "jump": 1.0,
    "jump_hi": 10.8933,
    "jump_mean": 3.3333
   },
   {
    "x": "19 Oct",
    "y": 10,
    "shown": "10",
    "lo": 3.26,
    "hi": 20.34,
    "mean": 11.8,
    "near_lo": 7.53,
    "near_hi": 16.07,
    "jump": 1.0,
    "jump_hi": 10.492,
    "jump_mean": 3.2105
   },
   {
    "x": "26 Oct",
    "y": 9,
    "shown": "9",
    "lo": 3.4,
    "hi": 20.2,
    "mean": 11.8,
    "near_lo": 7.6,
    "near_hi": 16.0,
    "jump": 1.0,
    "jump_hi": 10.32,
    "jump_mean": 3.1579
   },
   {
    "x": "2 Nov",
    "y": 10,
    "shown": "10",
    "lo": 3.53,
    "hi": 19.77,
    "mean": 11.65,
    "near_lo": 7.59,
    "near_hi": 15.71,
    "jump": 1.0,
    "jump_hi": 9.976,
    "jump_mean": 3.0526
   },
   {
    "x": "9 Nov",
    "y": 9,
    "shown": "9",
    "status": "below",
    "signal": "rule 3",
    "lo": 3.72,
    "hi": 19.68,
    "mean": 11.7,
    "near_lo": 7.71,
    "near_hi": 15.69,
    "jump": 1.0,
    "jump_hi": 9.804,
    "jump_mean": 3.0
   },
   {
    "x": "16 Nov",
    "y": 10,
    "shown": "10",
    "lo": 6.585,
    "hi": 12.665,
    "mean": 9.625,
    "near_lo": 8.105,
    "near_hi": 11.145,
    "jump": 1.0,
    "jump_hi": 3.7349,
    "jump_mean": 1.1429
   },
   {
    "x": "23 Nov",
    "y": 3,
    "shown": "3",
    "status": "below",
    "signal": "rule 1",
    "lo": 6.6742,
    "hi": 12.6592,
    "mean": 9.6667,
    "near_lo": 8.1704,
    "near_hi": 11.1629,
    "jump": 7.0,
    "jump_hi": 3.6765,
    "jump_mean": 1.125
   }
  ],
  "schema": "vedha.chart/2",
  "kind": "control",
  "unit": "count",
  "from_zero": false,
  "center": 9.6667,
  "emphasis": "23 Nov",
  "legend": "shaded: its normal range, from the periods before each one \u00b7 dotted: its near-limit lines \u00b7 red: outside its limits (rule 1) \u00b7 purple ring: a jump past its jump limit \u00b7 orange: 3 of the last 4 beyond a near-limit line (rule 2) \u00b7 grey: 8 or more in a row on one side of the centre (rule 3)"
 },
 "run_view": {
  "stage": "read",
  "stages": [
   "Intent",
   "Plan",
   "Build",
   "Read"
  ],
  "title": "step in this week or let it run",
  "subtitle": "2\u20138 Nov 2026 \u00b7 data as of 10 Nov 2026 \u00b7 plan v1",
  "badge": "Run \u00b7 2\u20138 Nov 2026",
  "cards": [
   {
    "label": "Who \u00b7 how often",
    "value": "CRO \u00b7 every week"
   },
   {
    "label": "Decision",
    "value": "hold and watch \u00b7 coaching and pricing at the weak stage \u00b7 tighten the discount policy \u00b7 push a lead source"
   },
   {
    "label": "Analytical scenario",
    "value": "diagnose"
   }
  ],
  "plan_id": "plan_7e824ddf34b2",
  "version": 1,
  "run_id": "run_d463396e7c0c",
  "period": "2\u20138 Nov 2026",
  "answer": {
   "option": "hold and watch",
   "finding": "No change stands out as a likely cause in this period, so the reason for the slowdown is not identified.",
   "lever": "none in the business model for speed: watch it",
   "owner": "VP Sales",
   "watch": "days lead to qualified by close",
   "check_by": "next Monday",
   "because": "Nothing stands out"
  },
  "last_period": {
   "period": "26 Oct \u2013 1 Nov 2026",
   "decided": "hold and watch",
   "watch": "days lead to qualified by close",
   "moved": "none",
   "outcome": "keep",
   "numbers": "2.67 then, 2.85 now: within its normal noise of \u00b11.32",
   "not_checked": "the business model has no one-off event log"
  },
  "checks": [
   {
    "name": "complete",
    "status": "pass",
    "why": ""
   }
  ],
  "checks_line": null,
  "panels": [
   {
    "signals": [],
    "n": 1,
    "title": "Is the won deal count move real?",
    "status": "ran",
    "finding": "Won deal count by close is 2 in 2\u20138 Nov 2026, below its normal range (3.35\u201314.55 over up to 20 settled weeks before).",
    "because": "",
    "branch": "So step 2 asks: Creation, conversion or speed?",
    "move": "real",
    "added": false,
    "charts": [
     {
      "type": "line",
      "insight_type": "xmr",
      "title": "New ACV by close",
      "unit": "usd",
      "metric": "new_acv_usd_by_close",
      "band": [
       481649.7921550004,
       6051361.771595
      ],
      "source": "s1.B4",
      "pivot": {
       "spec": {
        "metrics": [
         "new_acv_usd_by_close"
        ],
        "rows": "segment",
        "time_columns": true,
        "time": {
         "grain": "monthly",
         "start": "2025-11-01",
         "end": "2026-10-31"
        },
        "totals": true,
        "version": 2
       },
       "exact": true,
       "base_plan_id": "plan_f2567fca1812"
      },
      "points": [
       {
        "x": "Nov 25",
        "y": 3384565.45,
        "shown": "$3.38M"
       },
       {
        "x": "Dec 25",
        "y": 4381351.44,
        "shown": "$4.38M",
        "lo": 832938,
        "hi": 4381731,
        "mean": 2607334,
        "near_lo": 1720136,
        "near_hi": 3494532,
        "jump": 996786,
        "jump_hi": 2179973,
        "jump_mean": 667066
       },
       {
        "x": "Jan 26",
        "y": 2512810.37,
        "shown": "$2.51M",
        "lo": 940193,
        "hi": 4781337,
        "mean": 2860765,
        "near_lo": 1900479,
        "near_hi": 3821051,
        "jump": 1868541,
        "jump_hi": 2359560,
        "jump_mean": 722020
       },
       {
        "x": "Feb 26",
        "y": 3867668.94,
        "shown": "$3.87M",
        "lo": 461020,
        "hi": 5173521,
        "mean": 2817271,
        "near_lo": 1639146,
        "near_hi": 3995396,
        "jump": 1354859,
        "jump_hi": 2894822,
        "jump_mean": 885808
       },
       {
        "x": "Mar 26",
        "y": 5317917.93,
        "shown": "$5.32M",
        "lo": 421772,
        "hi": 5446191,
        "mean": 2933982,
        "near_lo": 1677877,
        "near_hi": 4190087,
        "jump": 1450249,
        "jump_hi": 3086429,
        "jump_mean": 944440
       },
       {
        "x": "Apr 26",
        "y": 2801469.55,
        "shown": "$2.80M",
        "lo": 510671,
        "hi": 5834080,
        "mean": 3172375,
        "near_lo": 1841523,
        "near_hi": 4503228,
        "jump": 2516448,
        "jump_hi": 3270094,
        "jump_mean": 1000641
       },
       {
        "x": "May 26",
        "y": 2841449.3,
        "shown": "$2.84M",
        "lo": 73747,
        "hi": 6203566,
        "mean": 3138657,
        "near_lo": 1606202,
        "near_hi": 4671111,
        "jump": 39980,
        "jump_hi": 3765460,
        "jump_mean": 1152221
       },
       {
        "x": "Jun 26",
        "y": 3270103.97,
        "shown": "$3.27M",
        "lo": 317940,
        "hi": 5909838,
        "mean": 3113889,
        "near_lo": 1715915,
        "near_hi": 4511864,
        "jump": 428655,
        "jump_hi": 3435023,
        "jump_mean": 1051109
       },
       {
        "x": "Jul 26",
        "y": 5057384.44,
        "shown": "$5.06M",
        "lo": 467934,
        "hi": 5783877,
        "mean": 3125906,
        "near_lo": 1796920,
        "near_hi": 4454892,
        "jump": 1787280,
        "jump_hi": 3265508,
        "jump_mean": 999237
       },
       {
        "x": "Aug 26",
        "y": 3438492.46,
        "shown": "$3.44M",
        "lo": 444651,
        "hi": 6083086,
        "mean": 3263869,
        "near_lo": 1854260,
        "near_hi": 4673477,
        "jump": 1618892,
        "jump_hi": 3463610,
        "jump_mean": 1059856
       },
       {
        "x": "Sep 26",
        "y": 3131439.18,
        "shown": "$3.13M",
        "lo": 350076,
        "hi": 6200944,
        "mean": 3275510,
        "near_lo": 1812793,
        "near_hi": 4738227,
        "jump": 307053,
        "jump_hi": 3594105,
        "jump_mean": 1099787
       },
       {
        "x": "Oct 26",
        "y": 255888.14,
        "shown": "$255.9K",
        "status": "below",
        "signal": "rule 1",
        "lo": 481650,
        "hi": 6051362,
        "mean": 3266506,
        "near_lo": 1874078,
        "near_hi": 4658934,
        "jump": 2875551,
        "jump_hi": 3421395,
        "jump_mean": 1046938
       }
      ],
      "schema": "vedha.chart/2",
      "kind": "control",
      "from_zero": false,
      "center": 3266506,
      "emphasis": "Oct 26",
      "legend": "shaded: its normal range, from the periods before each one \u00b7 dotted: its near-limit lines \u00b7 red: outside its limits (rule 1)",
      "role": "goal"
     }
    ],
    "table": null,
    "numbers": [
     {
      "name": "won deal count by close",
      "value": "2"
     },
     {
      "name": "normal periods",
      "value": "20"
     },
     {
      "name": "vs normal",
      "value": "below"
     },
     {
      "name": "signal",
      "value": "outside its range, below"
     },
     {
      "name": "level shift periods",
      "value": "7"
     }
    ],
    "cards": [
     {
      "metric": "won deal count by close",
      "shown": "2"
     },
     {
      "metric": "normal periods",
      "shown": "20"
     },
     {
      "metric": "vs normal",
      "shown": "below"
     },
     {
      "metric": "signal",
      "shown": "outside its range, below"
     },
     {
      "metric": "level shift periods",
      "shown": "7"
     }
    ],
    "reasoning": "Won deal count by close is 2 in 2\u20138 Nov 2026, below its normal range (3.35\u201314.55 over up to 20 settled weeks before). That is outside the range it normally moves in, so the run treats it as a real move rather than ordinary variation. A typical week sits around 9, so this is about 7 below it. It has been on the low side of its average for 7 weeks in a row; 8 in a row would mark a new, lower level rather than a passing dip. Last week the call was to hold and watch, watching days lead to qualified by close. It has not moved since (2.67 then, 2.85 now, within its normal noise of \u00b11.32), so that call has not shown an effect yet."
   },
   {
    "signals": [],
    "n": 2,
    "title": "Creation, conversion or speed?",
    "status": "ran",
    "finding": "Speed is what stands out among creation, conversion and speed, with median days to win at 21.50 days across 51 leads.",
    "because": "",
    "branch": "So step 3 asks: Where exactly?",
    "move": "parts:funnel",
    "added": false,
    "charts": [],
    "table": null,
    "numbers": [
     {
      "name": "lead count",
      "value": "51"
     },
     {
      "name": "win rate by close",
      "value": "3.7%"
     },
     {
      "name": "median days to win",
      "value": "21.50"
     }
    ],
    "cards": [
     {
      "metric": "lead count",
      "shown": "51"
     },
     {
      "metric": "win rate by close",
      "shown": "3.7%"
     },
     {
      "metric": "median days to win",
      "shown": "21.50"
     }
    ],
    "reasoning": "Step 1 found a move worth explaining, so this is where the run starts looking for why. Creation and conversion stayed inside their normal range, so they are ruled out as the reason. Speed is what stands out among creation, conversion and speed, with median days to win at 21.50 days across 51 leads."
   },
   {
    "signals": [],
    "n": 3,
    "title": "Where exactly?",
    "status": "ran",
    "finding": "Within speed, the step from quoted to negotiation is the weakest, at 9 days (3.83 days\u20138.49 days), against 5.50 days from qualified to quoted.",
    "because": "",
    "branch": "So step 4 asks: One segment, or everywhere?",
    "move": "items",
    "added": false,
    "charts": [
     {
      "type": "bars",
      "insight_type": "decomposition",
      "title": "New ACV by segment",
      "metric": "new_acv_usd",
      "source": "s1.E3",
      "points": [
       {
        "x": "Enterprise",
        "y": -248900,
        "shown": "-$248.9K",
        "status": "below"
       },
       {
        "x": "Mid-market",
        "y": 61000,
        "shown": "$61.0K"
       },
       {
        "x": "SMB",
        "y": 28900,
        "shown": "$28.9K"
       }
      ],
      "more": 2,
      "table": {
       "columns": [
        {
         "key": "name",
         "label": "Member",
         "align": "left"
        },
        {
         "key": "value",
         "label": "Value",
         "align": "right"
        }
       ],
       "rows": [
        {
         "cells": {
          "name": "Enterprise",
          "value": "-$248.9K"
         },
         "flag": "below",
         "tone": null
        },
        {
         "cells": {
          "name": "Mid-market",
          "value": "$61.0K"
         },
         "flag": null,
         "tone": null
        },
        {
         "cells": {
          "name": "SMB",
          "value": "$28.9K"
         },
         "flag": null,
         "tone": null
        }
       ],
       "total": null,
       "note": "The 3 largest of 5; the rest, and so the total, are not shown."
      },
      "schema": "vedha.chart/2",
      "kind": "bars",
      "unit": "usd",
      "from_zero": true,
      "center": null,
      "emphasis": null,
      "legend": "and 2 more not shown"
     }
    ],
    "table": null,
    "numbers": [],
    "cards": [],
    "reasoning": "Step 2 pointed to speed, so the run looks there next. Within speed, the step from quoted to negotiation is the weakest, at 9 days (3.83 days\u20138.49 days), against 5.50 days from qualified to quoted."
   },
   {
    "signals": [],
    "n": 4,
    "title": "One segment, or everywhere?",
    "status": "ran",
    "finding": "The Premium add-on segment stands out from the other product add-on slices.",
    "because": "",
    "branch": "So step 5 asks: What changed there?",
    "move": "where:region+segment+product_addon",
    "added": false,
    "charts": [],
    "table": null,
    "numbers": [
     {
      "name": "slice picked by",
      "value": "the largest slice gap; gaps within 0.01 of it tie, and a tie goes to the slice holding more of its dimension's gap"
     }
    ],
    "cards": [
     {
      "metric": "slice picked by",
      "shown": "the largest slice gap; gaps within 0.01 of it tie, and a tie goes to the slice holding more of its dimension's gap"
     }
    ],
    "reasoning": "Step 3 pointed to days quoted to negotiation, so the run looks there next. The Premium add-on segment stands out from the other product add-on slices."
   },
   {
    "signals": [],
    "n": 5,
    "title": "What changed there?",
    "status": "ran",
    "finding": "No change stands out as a likely cause in this period, so the reason for the slowdown is not identified.",
    "because": "Nothing stands out",
    "branch": "So the run stops here: hold and watch.",
    "move": "influences",
    "added": false,
    "charts": [],
    "table": null,
    "numbers": [],
    "cards": [],
    "reasoning": "Step 4 pointed to Premium (product addon), so the run looks there next. No change stands out as a likely cause in this period, so the reason for the slowdown is not identified."
   }
  ],
  "ruled_out": [
   "Creation: inside its normal range",
   "Conversion: inside its normal range"
  ],
  "warnings": [],
  "gaps": [],
  "pins": [
   {
    "measure": "Won deal count by close",
    "who": "all of New Business",
    "when": "last complete week",
    "compared_with": "its normal (XMR), up to 20 settled periods before"
   },
   {
    "measure": "won deal count's parts: creation, conversion, speed",
    "who": "all of New Business",
    "when": "last complete week",
    "compared_with": "its normal (XMR), up to 20 settled periods before"
   },
   {
    "measure": "Lead count by close",
    "who": "the part question 2 finds",
    "when": "last complete week",
    "compared_with": "its normal (XMR), up to 20 settled periods before"
   },
   {
    "measure": "what question 3 finds",
    "who": "by region, segment, product addon",
    "when": "last complete week",
    "compared_with": "its normal (XMR), up to 20 settled periods before"
   },
   {
    "measure": "Discount floor breach rate",
    "who": "the slice question 4 finds",
    "when": "last complete week",
    "compared_with": "its normal (XMR), up to 20 settled periods before"
   }
  ],
  "path": [
   "1 \u00b7 outside its normal",
   "2 \u00b7 speed",
   "3 \u00b7 days quoted to negotiation",
   "4 \u00b7 Premium (product addon)",
   "5 \u00b7 nothing stands out"
  ],
  "traced": "13 of 13 numbers traced to their source",
  "decide": {
   "options": [
    {
     "id": "hold",
     "label": "hold and watch",
     "pointed": true
    },
    {
     "id": "coaching_and_pricing_at_the_weak_stage",
     "label": "coaching and pricing at the weak stage",
     "pointed": false
    },
    {
     "id": "tighten_the_discount_policy",
     "label": "tighten the discount policy",
     "pointed": false
    },
    {
     "id": "push_a_lead_source",
     "label": "push a lead source",
     "pointed": false
    }
   ]
  },
  "next": "Runs again every Monday on new data, and opens with whether days lead to qualified by close moved.",
  "narrative": {
   "headline": "Hold and watch: won deals are below their normal range, the slowdown is in speed, mainly from quoted to negotiation, in the Premium add-on segment.",
   "sections": [
    {
     "key": "happened",
     "title": "What happened",
     "text": "Won deal count by close is 2 in 2\u20138 Nov 2026, below its normal range (3.35\u201314.55 over up to 20 settled weeks before). That is outside the range it normally moves in, so the run treats it as a real move rather than ordinary variation. A typical week sits around 9, so this is about 7 below it. It has been on the low side of its average for 7 weeks in a row; 8 in a row would mark a new, lower level rather than a passing dip. Last week the call was to hold and watch, watching days lead to qualified by close. It has not moved since (2.67 then, 2.85 now, within its normal noise of \u00b11.32), so that call has not shown an effect yet.",
     "steps": [
      1
     ],
     "evidence": []
    },
    {
     "key": "why",
     "title": "Why",
     "text": "To find out why, the run asked \u201cCreation, conversion or speed?\u201d Creation and conversion stayed inside their normal range, so they are ruled out as the reason. Speed is what stands out among creation, conversion and speed, with median days to win at 21.50 days across 51 leads. That points to speed, so the run then asked \u201cWhere exactly?\u201d Within speed, the step from quoted to negotiation is the weakest, at 9 days (3.83 days\u20138.49 days), against 5.50 days from qualified to quoted. That points to days quoted to negotiation, so the run then asked \u201cOne segment, or everywhere?\u201d The Premium add-on segment stands out from the other product add-on slices. That points to Premium (product addon), so the run then asked \u201cWhat changed there?\u201d No change stands out as a likely cause in this period, so the reason for the slowdown is not identified.",
     "steps": [
      2,
      3,
      4,
      5
     ],
     "evidence": []
    },
    {
     "key": "do",
     "title": "What to do",
     "text": "The plan set its rule before it ran: if speed moved, hold and watch. That is what this run found, so that is the call. The business model has no lever to pull on speed, so the move is to watch it closely rather than act on it. It sits with VP Sales. Check again next Monday, watching days lead to qualified by close: that is the number this call is judged by.",
     "steps": [],
     "evidence": []
    },
    {
     "key": "change",
     "title": "What would change the call",
     "text": "The call rests on what the run found. Had it found something else, the plan would lead elsewhere. If creation moved, across slices: push a lead source. If conversion moved, across slices: coaching and pricing at the weak stage.",
     "steps": [],
     "evidence": []
    }
   ],
   "by_step": {
    "1": "Won deal count by close is 2 in 2\u20138 Nov 2026, below its normal range (3.35\u201314.55 over up to 20 settled weeks before). That is outside the range it normally moves in, so the run treats it as a real move rather than ordinary variation. A typical week sits around 9, so this is about 7 below it. It has been on the low side of its average for 7 weeks in a row; 8 in a row would mark a new, lower level rather than a passing dip. Last week the call was to hold and watch, watching days lead to qualified by close. It has not moved since (2.67 then, 2.85 now, within its normal noise of \u00b11.32), so that call has not shown an effect yet.",
    "2": "Step 1 found a move worth explaining, so this is where the run starts looking for why. Creation and conversion stayed inside their normal range, so they are ruled out as the reason. Speed is what stands out among creation, conversion and speed, with median days to win at 21.50 days across 51 leads.",
    "3": "Step 2 pointed to speed, so the run looks there next. Within speed, the step from quoted to negotiation is the weakest, at 9 days (3.83 days\u20138.49 days), against 5.50 days from qualified to quoted.",
    "4": "Step 3 pointed to days quoted to negotiation, so the run looks there next. The Premium add-on segment stands out from the other product add-on slices.",
    "5": "Step 4 pointed to Premium (product addon), so the run looks there next. No change stands out as a likely cause in this period, so the reason for the slowdown is not identified."
   },
   "text": "Hold and watch: won deals are below their normal range, the slowdown is in speed, mainly from quoted to negotiation, in the Premium add-on segment. Won deal count by close is 2 in 2\u20138 Nov 2026, below its normal range (3.35\u201314.55 over up to 20 settled weeks before). That is outside the range it normally moves in, so the run treats it as a real move rather than ordinary variation. A typical week sits around 9, so this is about 7 below it. It has been on the low side of its average for 7 weeks in a row; 8 in a row would mark a new, lower level rather than a passing dip. Last week the call was to hold and watch, watching days lead to qualified by close. It has not moved since (2.67 then, 2.85 now, within its normal noise of \u00b11.32), so that call has not shown an effect yet. To find out why, the run asked \u201cCreation, conversion or speed?\u201d Creation and conversion stayed inside their normal range, so they are ruled out as the reason. Speed is what stands out among creation, conversion and speed, with median days to win at 21.50 days across 51 leads. That points to speed, so the run then asked \u201cWhere exactly?\u201d Within speed, the step from quoted to negotiation is the weakest, at 9 days (3.83 days\u20138.49 days), against 5.50 days from qualified to quoted. That points to days quoted to negotiation, so the run then asked \u201cOne segment, or everywhere?\u201d The Premium add-on segment stands out from the other product add-on slices. That points to Premium (product addon), so the run then asked \u201cWhat changed there?\u201d No change stands out as a likely cause in this period, so the reason for the slowdown is not identified. The plan set its rule before it ran: if speed moved, hold and watch. That is what this run found, so that is the call. The business model has no lever to pull on speed, so the move is to watch it closely rather than act on it. It sits with VP Sales. Check again next Monday, watching days lead to qualified by close: that is the number this call is judged by. The call rests on what the run found. Had it found something else, the plan would lead elsewhere. If creation moved, across slices: push a lead source. If conversion moved, across slices: coaching and pricing at the weak stage."
  },
  "schema": "vedha.view/1",
  "kind": "run"
 },
 "plan_view": {
  "stage": "plan",
  "stages": [
   "Intent",
   "Plan",
   "Build",
   "Read"
  ],
  "title": "step in this week or let it run",
  "subtitle": "26 Oct \u2013 1 Nov 2026 \u00b7 every week",
  "badge": "Plan v1 \u00b7 not yet run",
  "cards": [
   {
    "label": "Who \u00b7 how often",
    "value": "CRO \u00b7 every week"
   },
   {
    "label": "Decision",
    "value": "hold and watch \u00b7 coaching and pricing at the weak stage \u00b7 tighten the discount policy \u00b7 push a lead source"
   },
   {
    "label": "Analytical scenario",
    "value": "diagnose"
   }
  ],
  "plan_id": "plan_7e824ddf34b2",
  "version": 1,
  "status": "superseded",
  "reused": false,
  "changes": [],
  "persona_conflict": null,
  "inferred": [],
  "understood": [
   {
    "name": "Who",
    "value": "CRO",
    "from": "owner",
    "evidence": null,
    "inferred": false
   },
   {
    "name": "How often",
    "value": "every week",
    "from": "owner",
    "evidence": null,
    "inferred": false
   },
   {
    "name": "Decision",
    "value": "step in this week or let it run",
    "from": "owner",
    "evidence": null,
    "inferred": false
   },
   {
    "name": "Area",
    "value": "New Business",
    "from": "business model",
    "evidence": "the only workflow with a goal metric for won deals",
    "inferred": true
   }
  ],
  "scope": {
   "tree": {
    "label": "won deal count",
    "kind": "over the period",
    "formula": "creation \u00b7 conversion \u00b7 speed",
    "means": "won deal count = creation \u00d7 conversion \u00d7 speed; each against its own normal",
    "identity": null,
    "children": [
     {
      "label": "creation",
      "kind": "lead count",
      "means": null,
      "splits": []
     },
     {
      "label": "conversion",
      "kind": "win rate by close",
      "means": null,
      "splits": []
     },
     {
      "label": "speed",
      "kind": "days lead to qualified \u00b7 days qualified to quoted \u00b7 days quoted to negotiation \u00b7 days negotiation to close",
      "means": null,
      "splits": []
     }
    ]
   },
   "cuts": [
    {
     "label": "region",
     "added_by_user": false
    },
    {
     "label": "segment",
     "added_by_user": false
    },
    {
     "label": "product addon",
     "added_by_user": false
    }
   ],
   "read_as": [
    {
     "label": "Area",
     "value": "New Business"
    },
    {
     "label": "Period",
     "value": "26 Oct \u2013 1 Nov 2026 \u00b7 last complete week"
    },
    {
     "label": "Compared with",
     "value": "its own normal, up to 20 settled periods before",
     "detail": "Won deal count by close: 3.19\u201315.51"
    },
    {
     "label": "Checks before any number counts",
     "value": "complete"
    },
    {
     "label": "Pattern",
     "value": "Why it moved \u00b7 New Business, from the business model"
    }
   ],
   "not_covered": [
    "one-off events: the business model has no event log, so one-off events can't be ruled out"
   ],
   "confirm": "Is this what you look at every week?"
  },
  "chain": {
   "questions": [
    {
     "n": 1,
     "id": "a",
     "title": "Is the won deal count move real?",
     "detail": "all of New Business \u00b7 last complete week \u00b7 against its normal, up to 20 settled periods before",
     "looks_at": "won deal count by close \u00b7 median days to win",
     "decides_between": "coaching and pricing at the weak stage \u00b7 hold and watch \u00b7 push a lead source \u00b7 tighten the discount policy",
     "can": "can",
     "reason": "",
     "added_by_user": false
    },
    {
     "n": 2,
     "id": "b",
     "title": "Creation, conversion or speed?",
     "detail": "all of New Business \u00b7 last complete week \u00b7 against its normal, up to 20 settled periods before",
     "looks_at": "lead count \u00b7 win rate by close \u00b7 days lead to qualified \u00b7 days qualified to quoted \u00b7 days quoted to negotiation \u00b7 days negotiation to close",
     "decides_between": "coaching and pricing at the weak stage \u00b7 hold and watch \u00b7 push a lead source \u00b7 tighten the discount policy",
     "can": "can",
     "reason": "",
     "added_by_user": false
    },
    {
     "n": 3,
     "id": "c",
     "title": "Where exactly?",
     "detail": "the part question 2 finds \u00b7 last complete week \u00b7 against its normal, up to 20 settled periods before",
     "looks_at": "lead count by close \u00b7 qualified count by close \u00b7 quoted count by close \u00b7 negotiating count by close \u00b7 won deal count by close \u00b7 days lead to qualified \u00b7 days qualified to quoted \u00b7 days quoted to negotiation \u00b7 days negotiation to close",
     "decides_between": "coaching and pricing at the weak stage \u00b7 hold and watch \u00b7 tighten the discount policy",
     "can": "can",
     "reason": "",
     "added_by_user": false
    },
    {
     "n": 4,
     "id": "d",
     "title": "One segment, or everywhere?",
     "detail": "by region, segment, product addon \u00b7 last complete week \u00b7 against its normal, up to 20 settled periods before",
     "looks_at": "what question 3 finds",
     "decides_between": "coaching and pricing at the weak stage \u00b7 hold and watch \u00b7 push a lead source \u00b7 tighten the discount policy",
     "can": "can",
     "reason": "",
     "added_by_user": false
    },
    {
     "n": 5,
     "id": "e",
     "title": "What changed there?",
     "detail": "the slice question 4 finds \u00b7 last complete week \u00b7 against its normal, up to 20 settled periods before",
     "looks_at": "discount floor breach rate \u00b7 lost deal count \u00b7 avg discount pct won \u00b7 won deal count",
     "decides_between": "coaching and pricing at the weak stage \u00b7 hold and watch \u00b7 push a lead source \u00b7 tighten the discount policy",
     "can": "partly",
     "reason": "one-off events: the business model has no event log, so one-off events can't be ruled out",
     "added_by_user": false
    }
   ],
   "stop": "Stops as soon as one option is clearly ahead (60% of the move in one place counts as one place) \u00b7 questions after that point are not run.",
   "answers": [
    {
     "if": "not real, or inside its normal",
     "option": "hold and watch",
     "owner": "VP Sales",
     "lever": "none: nothing real to act on",
     "watch": "won deal count by close",
     "check_by": "next Monday"
    },
    {
     "if": "creation moved, across slices",
     "option": "push a lead source",
     "owner": "VP Sales",
     "lever": "push a lead source",
     "watch": "lead count",
     "check_by": "in 4 weeks"
    },
    {
     "if": "conversion moved, across slices",
     "option": "coaching and pricing at the weak stage",
     "owner": "VP Sales",
     "lever": "coaching and pricing at the weak stage",
     "watch": "won deal count by close",
     "check_by": "in 2 weeks"
    },
    {
     "if": "creation moved",
     "option": "push a lead source",
     "owner": "CMO \u00b7 SDR lead",
     "lever": "push a lead source",
     "watch": "lead count",
     "check_by": "in 4 weeks"
    },
    {
     "if": "conversion moved",
     "option": "coaching and pricing at the weak stage",
     "owner": "the segment's sales manager",
     "lever": "coaching and pricing at the weak stage",
     "watch": "won deal count by close",
     "check_by": "in 2 weeks"
    },
    {
     "if": "speed moved",
     "option": "hold and watch",
     "owner": "VP Sales",
     "lever": "none in the business model for speed: watch it",
     "watch": "days lead to qualified by close",
     "check_by": "next Monday"
    },
    {
     "if": "the data fails a check",
     "option": "hold and watch",
     "owner": "VP Sales",
     "lever": "none: confirm the data first",
     "watch": "won deal count by close",
     "check_by": "next Monday"
    }
   ],
   "confirm": "Is this the order you'd think it through?"
  },
  "preview": {
   "chips": [
    "delivered as a live dashboard",
    "refreshes every Monday",
    "same plan \u00b7 new data",
    "opens with last period"
   ],
   "board_title": "step in this week or let it run",
   "answer_fields": [
    "option",
    "finding",
    "lever",
    "owner",
    "what to watch",
    "check by"
   ],
   "panels": [
    {
     "n": 1,
     "title": "Is the won deal count move real?",
     "visual": "trend vs normal band",
     "caption": "won deal count by close this period against its own normal (won deal count by the date items close, final when the period ends); the data checks first"
    },
    {
     "n": 2,
     "title": "Creation, conversion or speed?",
     "visual": "bridge",
     "caption": "won deal count = creation \u00d7 conversion \u00d7 speed; each against its own normal"
    },
    {
     "n": 3,
     "title": "Where exactly?",
     "visual": "stage rates",
     "caption": "inside the part found: each stage or item against its own normal"
    },
    {
     "n": 4,
     "title": "One segment, or everywhere?",
     "visual": "split ranked",
     "caption": "what was found, by region, segment, product addon; each slice against its own normal"
    },
    {
     "n": 5,
     "title": "What changed there?",
     "visual": "trend vs normal band",
     "caption": "the inputs that move it, in that slice, each against its own normal; seasonality ruled out"
    }
   ],
   "ruled_out": [
    "branches not taken \u00b7 seasonality \u00b7 one-off events",
    "pins: measure \u00b7 who \u00b7 when \u00b7 compared with what",
    "checks: complete"
   ],
   "confirm": "Is this what you need?"
  },
  "approve": {
   "label": "Approve plan v1 and run it",
   "message": "Approve plan v1 and run it."
  },
  "schema": "vedha.view/1",
  "kind": "plan"
 },
 "none_view": {
  "stage": "read",
  "stages": [
   "Intent",
   "Plan",
   "Build",
   "Read"
  ],
  "title": "step in this week or let it run",
  "subtitle": "2\u20138 Nov 2026 \u00b7 data as of 10 Nov 2026 \u00b7 plan v1",
  "badge": "Run \u00b7 2\u20138 Nov 2026",
  "cards": [
   {
    "label": "Who \u00b7 how often",
    "value": "CRO \u00b7 every week"
   },
   {
    "label": "Decision",
    "value": "hold and watch \u00b7 coaching and pricing at the weak stage \u00b7 tighten the discount policy \u00b7 push a lead source"
   },
   {
    "label": "Analytical scenario",
    "value": "diagnose"
   }
  ],
  "plan_id": "plan_7e824ddf34b2",
  "version": 1,
  "run_id": "run_d463396e7c0c",
  "period": "2\u20138 Nov 2026",
  "answer": {
   "option": null,
   "finding": "No option is clearly ahead in this period.",
   "lever": null,
   "owner": null,
   "watch": null,
   "check_by": null,
   "because": null
  },
  "last_period": {
   "period": "26 Oct \u2013 1 Nov 2026",
   "decided": "hold and watch",
   "watch": "days lead to qualified by close",
   "moved": "none",
   "outcome": "keep",
   "numbers": "2.67 then, 2.85 now: within its normal noise of \u00b11.32",
   "not_checked": "the business model has no one-off event log"
  },
  "checks": [
   {
    "name": "ties out",
    "status": "fail",
    "why": "Billed and booked differ by more than the tolerance."
   }
  ],
  "checks_line": null,
  "panels": [
   {
    "signals": [],
    "n": 1,
    "title": "Is the won deal count move real?",
    "status": "ran",
    "finding": "Won deal count by close is 2 in 2\u20138 Nov 2026, below its normal range (3.35\u201314.55 over up to 20 settled weeks before).",
    "because": "",
    "branch": "So step 2 asks: Creation, conversion or speed?",
    "move": "real",
    "added": false,
    "charts": [
     {
      "type": "line",
      "insight_type": "xmr",
      "title": "New ACV by close",
      "unit": "usd",
      "metric": "new_acv_usd_by_close",
      "band": [
       481649.7921550004,
       6051361.771595
      ],
      "source": "s1.B4",
      "pivot": {
       "spec": {
        "metrics": [
         "new_acv_usd_by_close"
        ],
        "rows": "segment",
        "time_columns": true,
        "time": {
         "grain": "monthly",
         "start": "2025-11-01",
         "end": "2026-10-31"
        },
        "totals": true,
        "version": 2
       },
       "exact": true,
       "base_plan_id": "plan_f2567fca1812"
      },
      "points": [
       {
        "x": "Nov 25",
        "y": 3384565.45,
        "shown": "$3.38M"
       },
       {
        "x": "Dec 25",
        "y": 4381351.44,
        "shown": "$4.38M",
        "lo": 832938,
        "hi": 4381731,
        "mean": 2607334,
        "near_lo": 1720136,
        "near_hi": 3494532,
        "jump": 996786,
        "jump_hi": 2179973,
        "jump_mean": 667066
       },
       {
        "x": "Jan 26",
        "y": 2512810.37,
        "shown": "$2.51M",
        "lo": 940193,
        "hi": 4781337,
        "mean": 2860765,
        "near_lo": 1900479,
        "near_hi": 3821051,
        "jump": 1868541,
        "jump_hi": 2359560,
        "jump_mean": 722020
       },
       {
        "x": "Feb 26",
        "y": 3867668.94,
        "shown": "$3.87M",
        "lo": 461020,
        "hi": 5173521,
        "mean": 2817271,
        "near_lo": 1639146,
        "near_hi": 3995396,
        "jump": 1354859,
        "jump_hi": 2894822,
        "jump_mean": 885808
       },
       {
        "x": "Mar 26",
        "y": 5317917.93,
        "shown": "$5.32M",
        "lo": 421772,
        "hi": 5446191,
        "mean": 2933982,
        "near_lo": 1677877,
        "near_hi": 4190087,
        "jump": 1450249,
        "jump_hi": 3086429,
        "jump_mean": 944440
       },
       {
        "x": "Apr 26",
        "y": 2801469.55,
        "shown": "$2.80M",
        "lo": 510671,
        "hi": 5834080,
        "mean": 3172375,
        "near_lo": 1841523,
        "near_hi": 4503228,
        "jump": 2516448,
        "jump_hi": 3270094,
        "jump_mean": 1000641
       },
       {
        "x": "May 26",
        "y": 2841449.3,
        "shown": "$2.84M",
        "lo": 73747,
        "hi": 6203566,
        "mean": 3138657,
        "near_lo": 1606202,
        "near_hi": 4671111,
        "jump": 39980,
        "jump_hi": 3765460,
        "jump_mean": 1152221
       },
       {
        "x": "Jun 26",
        "y": 3270103.97,
        "shown": "$3.27M",
        "lo": 317940,
        "hi": 5909838,
        "mean": 3113889,
        "near_lo": 1715915,
        "near_hi": 4511864,
        "jump": 428655,
        "jump_hi": 3435023,
        "jump_mean": 1051109
       },
       {
        "x": "Jul 26",
        "y": 5057384.44,
        "shown": "$5.06M",
        "lo": 467934,
        "hi": 5783877,
        "mean": 3125906,
        "near_lo": 1796920,
        "near_hi": 4454892,
        "jump": 1787280,
        "jump_hi": 3265508,
        "jump_mean": 999237
       },
       {
        "x": "Aug 26",
        "y": 3438492.46,
        "shown": "$3.44M",
        "lo": 444651,
        "hi": 6083086,
        "mean": 3263869,
        "near_lo": 1854260,
        "near_hi": 4673477,
        "jump": 1618892,
        "jump_hi": 3463610,
        "jump_mean": 1059856
       },
       {
        "x": "Sep 26",
        "y": 3131439.18,
        "shown": "$3.13M",
        "lo": 350076,
        "hi": 6200944,
        "mean": 3275510,
        "near_lo": 1812793,
        "near_hi": 4738227,
        "jump": 307053,
        "jump_hi": 3594105,
        "jump_mean": 1099787
       },
       {
        "x": "Oct 26",
        "y": 255888.14,
        "shown": "$255.9K",
        "status": "below",
        "signal": "rule 1",
        "lo": 481650,
        "hi": 6051362,
        "mean": 3266506,
        "near_lo": 1874078,
        "near_hi": 4658934,
        "jump": 2875551,
        "jump_hi": 3421395,
        "jump_mean": 1046938
       }
      ],
      "schema": "vedha.chart/2",
      "kind": "control",
      "from_zero": false,
      "center": 3266506,
      "emphasis": "Oct 26",
      "legend": "shaded: its normal range, from the periods before each one \u00b7 dotted: its near-limit lines \u00b7 red: outside its limits (rule 1)",
      "role": "goal"
     }
    ],
    "table": null,
    "numbers": [
     {
      "name": "won deal count by close",
      "value": "2"
     },
     {
      "name": "normal periods",
      "value": "20"
     },
     {
      "name": "vs normal",
      "value": "below"
     },
     {
      "name": "signal",
      "value": "outside its range, below"
     },
     {
      "name": "level shift periods",
      "value": "7"
     }
    ],
    "cards": [
     {
      "metric": "won deal count by close",
      "shown": "2"
     },
     {
      "metric": "normal periods",
      "shown": "20"
     },
     {
      "metric": "vs normal",
      "shown": "below"
     },
     {
      "metric": "signal",
      "shown": "outside its range, below"
     },
     {
      "metric": "level shift periods",
      "shown": "7"
     }
    ],
    "reasoning": "Won deal count by close is 2 in 2\u20138 Nov 2026, below its normal range (3.35\u201314.55 over up to 20 settled weeks before). That is outside the range it normally moves in, so the run treats it as a real move rather than ordinary variation. A typical week sits around 9, so this is about 7 below it. It has been on the low side of its average for 7 weeks in a row; 8 in a row would mark a new, lower level rather than a passing dip. Last week the call was to hold and watch, watching days lead to qualified by close. It has not moved since (2.67 then, 2.85 now, within its normal noise of \u00b11.32), so that call has not shown an effect yet."
   },
   {
    "signals": [],
    "n": 2,
    "title": "Creation, conversion or speed?",
    "status": "ran",
    "finding": "Speed is what stands out among creation, conversion and speed, with median days to win at 21.50 days across 51 leads.",
    "because": "",
    "branch": "So step 3 asks: Where exactly?",
    "move": "parts:funnel",
    "added": false,
    "charts": [],
    "table": null,
    "numbers": [
     {
      "name": "lead count",
      "value": "51"
     },
     {
      "name": "win rate by close",
      "value": "3.7%"
     },
     {
      "name": "median days to win",
      "value": "21.50"
     }
    ],
    "cards": [
     {
      "metric": "lead count",
      "shown": "51"
     },
     {
      "metric": "win rate by close",
      "shown": "3.7%"
     },
     {
      "metric": "median days to win",
      "shown": "21.50"
     }
    ],
    "reasoning": "Step 1 found a move worth explaining, so this is where the run starts looking for why. Creation and conversion stayed inside their normal range, so they are ruled out as the reason. Speed is what stands out among creation, conversion and speed, with median days to win at 21.50 days across 51 leads."
   },
   {
    "signals": [],
    "n": 3,
    "title": "Where exactly?",
    "status": "ran",
    "finding": "Within speed, the step from quoted to negotiation is the weakest, at 9 days (3.83 days\u20138.49 days), against 5.50 days from qualified to quoted.",
    "because": "",
    "branch": "So step 4 asks: One segment, or everywhere?",
    "move": "items",
    "added": false,
    "charts": [
     {
      "type": "bars",
      "insight_type": "decomposition",
      "title": "New ACV by segment",
      "metric": "new_acv_usd",
      "source": "s1.E3",
      "points": [
       {
        "x": "Enterprise",
        "y": -248900,
        "shown": "-$248.9K",
        "status": "below"
       },
       {
        "x": "Mid-market",
        "y": 61000,
        "shown": "$61.0K"
       },
       {
        "x": "SMB",
        "y": 28900,
        "shown": "$28.9K"
       }
      ],
      "more": 2,
      "table": {
       "columns": [
        {
         "key": "name",
         "label": "Member",
         "align": "left"
        },
        {
         "key": "value",
         "label": "Value",
         "align": "right"
        }
       ],
       "rows": [
        {
         "cells": {
          "name": "Enterprise",
          "value": "-$248.9K"
         },
         "flag": "below",
         "tone": null
        },
        {
         "cells": {
          "name": "Mid-market",
          "value": "$61.0K"
         },
         "flag": null,
         "tone": null
        },
        {
         "cells": {
          "name": "SMB",
          "value": "$28.9K"
         },
         "flag": null,
         "tone": null
        }
       ],
       "total": null,
       "note": "The 3 largest of 5; the rest, and so the total, are not shown."
      },
      "schema": "vedha.chart/2",
      "kind": "bars",
      "unit": "usd",
      "from_zero": true,
      "center": null,
      "emphasis": null,
      "legend": "and 2 more not shown"
     }
    ],
    "table": null,
    "numbers": [],
    "cards": [],
    "reasoning": "Step 2 pointed to speed, so the run looks there next. Within speed, the step from quoted to negotiation is the weakest, at 9 days (3.83 days\u20138.49 days), against 5.50 days from qualified to quoted."
   },
   {
    "signals": [],
    "n": 4,
    "title": "One segment, or everywhere?",
    "status": "ran",
    "finding": "The Premium add-on segment stands out from the other product add-on slices.",
    "because": "",
    "branch": "So step 5 asks: What changed there?",
    "move": "where:region+segment+product_addon",
    "added": false,
    "charts": [],
    "table": null,
    "numbers": [
     {
      "name": "slice picked by",
      "value": "the largest slice gap; gaps within 0.01 of it tie, and a tie goes to the slice holding more of its dimension's gap"
     }
    ],
    "cards": [
     {
      "metric": "slice picked by",
      "shown": "the largest slice gap; gaps within 0.01 of it tie, and a tie goes to the slice holding more of its dimension's gap"
     }
    ],
    "reasoning": "Step 3 pointed to days quoted to negotiation, so the run looks there next. The Premium add-on segment stands out from the other product add-on slices."
   },
   {
    "signals": [],
    "n": 5,
    "title": "What changed there?",
    "status": "ran",
    "finding": "No change stands out as a likely cause in this period, so the reason for the slowdown is not identified.",
    "because": "Nothing stands out",
    "branch": "So the run stops here: hold and watch.",
    "move": "influences",
    "added": false,
    "charts": [],
    "table": null,
    "numbers": [],
    "cards": [],
    "reasoning": "Step 4 pointed to Premium (product addon), so the run looks there next. No change stands out as a likely cause in this period, so the reason for the slowdown is not identified."
   }
  ],
  "ruled_out": [
   "Creation: inside its normal range",
   "Conversion: inside its normal range"
  ],
  "warnings": [
   "The latest week is still settling."
  ],
  "gaps": [
   "The written-off amount is not in the business model, so collections could not be read."
  ],
  "pins": [
   {
    "measure": "Won deal count by close",
    "who": "all of New Business",
    "when": "last complete week",
    "compared_with": "its normal (XMR), up to 20 settled periods before"
   },
   {
    "measure": "won deal count's parts: creation, conversion, speed",
    "who": "all of New Business",
    "when": "last complete week",
    "compared_with": "its normal (XMR), up to 20 settled periods before"
   },
   {
    "measure": "Lead count by close",
    "who": "the part question 2 finds",
    "when": "last complete week",
    "compared_with": "its normal (XMR), up to 20 settled periods before"
   },
   {
    "measure": "what question 3 finds",
    "who": "by region, segment, product addon",
    "when": "last complete week",
    "compared_with": "its normal (XMR), up to 20 settled periods before"
   },
   {
    "measure": "Discount floor breach rate",
    "who": "the slice question 4 finds",
    "when": "last complete week",
    "compared_with": "its normal (XMR), up to 20 settled periods before"
   }
  ],
  "path": [
   "1 \u00b7 outside its normal",
   "2 \u00b7 speed",
   "3 \u00b7 days quoted to negotiation",
   "4 \u00b7 Premium (product addon)",
   "5 \u00b7 nothing stands out"
  ],
  "traced": "13 of 13 numbers traced to their source",
  "decide": {
   "options": [
    {
     "id": "hold",
     "label": "hold and watch",
     "pointed": true
    },
    {
     "id": "coaching_and_pricing_at_the_weak_stage",
     "label": "coaching and pricing at the weak stage",
     "pointed": false
    },
    {
     "id": "tighten_the_discount_policy",
     "label": "tighten the discount policy",
     "pointed": false
    },
    {
     "id": "push_a_lead_source",
     "label": "push a lead source",
     "pointed": false
    }
   ]
  },
  "next": "Runs again every Monday on new data, and opens with whether days lead to qualified by close moved.",
  "narrative": null,
  "schema": "vedha.view/1",
  "kind": "run"
 }
};

window.Lesson={
  "title": "消失的兩塊",
  "id": "square",
  "stops": {
    "look": 7.54,
    "fit": 7.54,
    "area": 7.54,
    "merge": 23.47,
    "test": 30.37,
    "won": 39.94
  },
  "segments": {
    "prologue": [
      0.0,
      7.54,
      "序章　廣場的缺口"
    ],
    "survey": [
      3.9,
      8.65,
      "沿著外框，看看四個角"
    ],
    "measure": [
      7.1,
      12.95,
      "兩條邊，兩個方向"
    ],
    "hintTurn": [
      14.6,
      18.43,
      "試著把一塊轉過來"
    ],
    "rotate": [
      7.54,
      23.47,
      "兩塊能不能重疊？"
    ],
    "again": [
      16.0,
      24.15,
      "疊在一起，還是兩塊"
    ],
    "combine": [
      23.47,
      30.37,
      "四塊地板，合成一個正方形"
    ],
    "magic": [
      30.37,
      40.0,
      "終章　不斷變化的廣場"
    ],
    "full": [
      0.0,
      40.0,
      "消失的兩塊　原片"
    ]
  },
  "geometry": {
    "look": {
      "frame": 227,
      "board": [
        0.320965439081192,
        0.1471341848373413,
        0.6790345907211304,
        0.7837015688419342
      ],
      "cut": [
        0.5405259132385254,
        0.5374639630317688
      ],
      "ratio": 0.6131789715806505
    },
    "merge": {
      "frame": 705,
      "board": [
        0.3207072615623474,
        0.14662998914718628,
        0.6792875528335571,
        0.7841066271066666
      ],
      "cut": [
        0.5405827760696411,
        0.5375156402587891
      ],
      "ratio": 0.6131834901684331
    },
    "test": {
      "frame": 912,
      "board": [
        0.3172794282436371,
        0.13986927270889282,
        0.6827206015586853,
        0.7895424664020538
      ],
      "cut": [
        0.5413602590560913,
        0.5382352769374847
      ],
      "ratio": 0.6131789387050629
    }
  },
  "branches": [
    {
      "phase": "look",
      "reason": "squares",
      "sample": "0",
      "id": "trace",
      "title": "沿著外框找一找",
      "seconds": 7.6,
      "lines": [
        "綠色地板鋪到了哪裡？",
        "沿著金色外框，慢慢走一圈。",
        "框裡還有哪些地方是空的？"
      ],
      "src": "assets/branches/trace.mp4"
    },
    {
      "phase": "look",
      "reason": "single",
      "sample": "1",
      "id": "cover",
      "title": "先試鋪一塊",
      "seconds": 7.2,
      "lines": [
        "先拿一塊長方形，放進右上角。",
        "右上角鋪好了。",
        "再看左下角，這一塊蓋得到嗎？"
      ],
      "src": "assets/branches/cover.mp4"
    },
    {
      "phase": "area",
      "reason": "sum",
      "sample": "a+b",
      "id": "rows",
      "title": "一排有幾格？",
      "seconds": 8.6,
      "lines": [
        "兩條邊加起來，算到的是長度。",
        "試試看，每排有 3 格。",
        "排成 2 排，要怎麼算總格數？"
      ],
      "src": "assets/branches/rows.mp4"
    },
    {
      "phase": "area",
      "reason": "sides",
      "sample": "a²",
      "id": "compare",
      "title": "同樣高，也同樣寬嗎？",
      "seconds": 7.8,
      "lines": [
        "左上角是正方形，兩邊都長 a。",
        "右上角跟它一樣高。",
        "那麼，右上角的寬是哪一段？"
      ],
      "src": "assets/branches/compare.mp4"
    },
    {
      "phase": "merge",
      "reason": "single",
      "sample": "ab",
      "id": "pair",
      "title": "疊在一起，還是兩塊",
      "seconds": 8.2,
      "lines": [
        "一個 ab，算到了這一塊。",
        "另一塊轉個方向，剛好疊上去。",
        "分開來看，總共要算幾個 ab？"
      ],
      "src": "assets/branches/pair.mp4"
    }
  ]
};

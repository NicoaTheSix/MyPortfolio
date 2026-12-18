export const COLORS={A:{name:'金',symbol:'╱',color:'#e7ad42',dark:'#48330b'},B:{name:'粉',symbol:'●',color:'#e38694',dark:'#4d202a'},C:{name:'藍',symbol:'✚',color:'#7badd5',dark:'#173b57'},D:{name:'綠',symbol:'◆',color:'#88b99b',dark:'#193f2b'}};
// Ten authored layouts; queue capacities fixed after offline rule search.
export const LEVELS=[
  {
    "name": "芒果冰封箱",
    "short": "芒果冰",
    "note": "先讀前後排的剩餘載量；等外緣的隊伍也會佔住暫存位。",
    "rows": [
      "..AAAA..",
      ".AAAAAA.",
      "AABBBBAA",
      "AABCCBAA",
      "AABDDBAA",
      "AABCCBAA",
      "AABBBBAA",
      ".AAAAAA.",
      "..CCCC..",
      "...CC..."
    ],
    "width": 8,
    "height": 10,
    "pixels": [
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      null,
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      null,
      "A",
      "A",
      "B",
      "B",
      "B",
      "B",
      "A",
      "A",
      "A",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      "A",
      "A",
      "A",
      "B",
      "D",
      "D",
      "B",
      "A",
      "A",
      "A",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      "A",
      "A",
      "A",
      "B",
      "B",
      "B",
      "B",
      "A",
      "A",
      null,
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      null,
      null,
      null,
      "C",
      "C",
      "C",
      "C",
      null,
      null,
      null,
      null,
      null,
      "C",
      "C",
      null,
      null,
      null
    ],
    "queues": [
      [
        {
          "color": "A",
          "total": 1,
          "id": "0-0-0"
        },
        {
          "color": "D",
          "total": 1,
          "id": "0-0-1"
        },
        {
          "color": "A",
          "total": 33,
          "id": "0-0-2"
        },
        {
          "color": "A",
          "total": 1,
          "id": "0-0-3"
        },
        {
          "color": "C",
          "total": 7,
          "id": "0-0-4"
        }
      ],
      [
        {
          "color": "B",
          "total": 1,
          "id": "0-1-0"
        },
        {
          "color": "C",
          "total": 1,
          "id": "0-1-1"
        },
        {
          "color": "B",
          "total": 1,
          "id": "0-1-2"
        },
        {
          "color": "B",
          "total": 1,
          "id": "0-1-3"
        },
        {
          "color": "B",
          "total": 11,
          "id": "0-1-4"
        }
      ],
      [
        {
          "color": "C",
          "total": 1,
          "id": "0-2-0"
        },
        {
          "color": "C",
          "total": 1,
          "id": "0-2-1"
        },
        {
          "color": "A",
          "total": 1,
          "id": "0-2-2"
        },
        {
          "color": "D",
          "total": 1,
          "id": "0-2-3"
        }
      ]
    ]
  },
  {
    "name": "雙膽小燈籠",
    "short": "雙膽小",
    "note": "先讀前後排的剩餘載量；等外緣的隊伍也會佔住暫存位。",
    "rows": [
      "..AAAA..",
      ".ABBBBA.",
      "AABCCBAA",
      "AABCCBAA",
      "AAABBAAA",
      "AAADDAAA",
      "AADCCDAA",
      "AADCCDAA",
      ".ADDDDA.",
      "..AAAA.."
    ],
    "width": 8,
    "height": 10,
    "pixels": [
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      null,
      null,
      null,
      "A",
      "B",
      "B",
      "B",
      "B",
      "A",
      null,
      "A",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      "A",
      "A",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      "A",
      "A",
      "A",
      "A",
      "B",
      "B",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "D",
      "D",
      "A",
      "A",
      "A",
      "A",
      "A",
      "D",
      "C",
      "C",
      "D",
      "A",
      "A",
      "A",
      "A",
      "D",
      "C",
      "C",
      "D",
      "A",
      "A",
      null,
      "A",
      "D",
      "D",
      "D",
      "D",
      "A",
      null,
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      null,
      null
    ],
    "queues": [
      [
        {
          "color": "C",
          "total": 1,
          "id": "1-0-0"
        },
        {
          "color": "A",
          "total": 1,
          "id": "1-0-1"
        },
        {
          "color": "B",
          "total": 1,
          "id": "1-0-2"
        },
        {
          "color": "D",
          "total": 1,
          "id": "1-0-3"
        },
        {
          "color": "C",
          "total": 5,
          "id": "1-0-4"
        },
        {
          "color": "C",
          "total": 1,
          "id": "1-0-5"
        }
      ],
      [
        {
          "color": "C",
          "total": 1,
          "id": "1-1-0"
        },
        {
          "color": "D",
          "total": 7,
          "id": "1-1-1"
        },
        {
          "color": "B",
          "total": 1,
          "id": "1-1-2"
        },
        {
          "color": "A",
          "total": 1,
          "id": "1-1-3"
        },
        {
          "color": "A",
          "total": 37,
          "id": "1-1-4"
        }
      ],
      [
        {
          "color": "B",
          "total": 7,
          "id": "1-2-0"
        },
        {
          "color": "D",
          "total": 1,
          "id": "1-2-1"
        },
        {
          "color": "A",
          "total": 1,
          "id": "1-2-2"
        },
        {
          "color": "B",
          "total": 1,
          "id": "1-2-3"
        },
        {
          "color": "D",
          "total": 1,
          "id": "1-2-4"
        }
      ]
    ]
  },
  {
    "name": "鳳梨分車行",
    "short": "鳳梨分",
    "note": "先讀前後排的剩餘載量；等外緣的隊伍也會佔住暫存位。",
    "rows": [
      "..D..D..",
      ".DDDDDD.",
      "..DDDD..",
      "..AAAA..",
      ".ABBBBA.",
      "AABCCBAA",
      "AABCCBAA",
      "AABCCBAA",
      ".ABBBBA.",
      "..AAAA.."
    ],
    "width": 8,
    "height": 10,
    "pixels": [
      null,
      null,
      "D",
      null,
      null,
      "D",
      null,
      null,
      null,
      "D",
      "D",
      "D",
      "D",
      "D",
      "D",
      null,
      null,
      null,
      "D",
      "D",
      "D",
      "D",
      null,
      null,
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      null,
      null,
      null,
      "A",
      "B",
      "B",
      "B",
      "B",
      "A",
      null,
      "A",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      "A",
      "A",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      "A",
      "A",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      "A",
      null,
      "A",
      "B",
      "B",
      "B",
      "B",
      "A",
      null,
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      null,
      null
    ],
    "queues": [
      [
        {
          "color": "A",
          "total": 1,
          "id": "2-0-0"
        },
        {
          "color": "C",
          "total": 3,
          "id": "2-0-1"
        },
        {
          "color": "A",
          "total": 1,
          "id": "2-0-2"
        },
        {
          "color": "D",
          "total": 1,
          "id": "2-0-3"
        },
        {
          "color": "A",
          "total": 21,
          "id": "2-0-4"
        },
        {
          "color": "A",
          "total": 1,
          "id": "2-0-5"
        }
      ],
      [
        {
          "color": "C",
          "total": 1,
          "id": "2-1-0"
        },
        {
          "color": "C",
          "total": 1,
          "id": "2-1-1"
        },
        {
          "color": "B",
          "total": 1,
          "id": "2-1-2"
        },
        {
          "color": "B",
          "total": 11,
          "id": "2-1-3"
        },
        {
          "color": "B",
          "total": 1,
          "id": "2-1-4"
        }
      ],
      [
        {
          "color": "D",
          "total": 1,
          "id": "2-2-0"
        },
        {
          "color": "C",
          "total": 1,
          "id": "2-2-1"
        },
        {
          "color": "D",
          "total": 1,
          "id": "2-2-2"
        },
        {
          "color": "D",
          "total": 9,
          "id": "2-2-3"
        },
        {
          "color": "B",
          "total": 1,
          "id": "2-2-4"
        }
      ]
    ]
  },
  {
    "name": "廟埕回字窗",
    "short": "廟埕回",
    "note": "先讀前後排的剩餘載量；等外緣的隊伍也會佔住暫存位。",
    "rows": [
      "AAAAAAAA",
      "ABBBBBBA",
      "ABCCCCBA",
      "ABCDDCBA",
      "ABCDDCBA",
      "ABCCCCBA",
      "ABBBBBBA",
      "AAAAAAAA"
    ],
    "width": 8,
    "height": 8,
    "pixels": [
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "B",
      "B",
      "B",
      "B",
      "B",
      "B",
      "A",
      "A",
      "B",
      "C",
      "C",
      "C",
      "C",
      "B",
      "A",
      "A",
      "B",
      "C",
      "D",
      "D",
      "C",
      "B",
      "A",
      "A",
      "B",
      "C",
      "D",
      "D",
      "C",
      "B",
      "A",
      "A",
      "B",
      "C",
      "C",
      "C",
      "C",
      "B",
      "A",
      "A",
      "B",
      "B",
      "B",
      "B",
      "B",
      "B",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A"
    ],
    "queues": [
      [
        {
          "color": "A",
          "total": 1,
          "id": "3-0-0"
        },
        {
          "color": "A",
          "total": 25,
          "id": "3-0-1"
        },
        {
          "color": "B",
          "total": 1,
          "id": "3-0-2"
        },
        {
          "color": "C",
          "total": 1,
          "id": "3-0-3"
        },
        {
          "color": "C",
          "total": 9,
          "id": "3-0-4"
        },
        {
          "color": "D",
          "total": 1,
          "id": "3-0-5"
        }
      ],
      [
        {
          "color": "C",
          "total": 1,
          "id": "3-1-0"
        },
        {
          "color": "B",
          "total": 17,
          "id": "3-1-1"
        },
        {
          "color": "D",
          "total": 1,
          "id": "3-1-2"
        },
        {
          "color": "B",
          "total": 1,
          "id": "3-1-3"
        },
        {
          "color": "D",
          "total": 1,
          "id": "3-1-4"
        }
      ],
      [
        {
          "color": "B",
          "total": 1,
          "id": "3-2-0"
        },
        {
          "color": "D",
          "total": 1,
          "id": "3-2-1"
        },
        {
          "color": "A",
          "total": 1,
          "id": "3-2-2"
        },
        {
          "color": "C",
          "total": 1,
          "id": "3-2-3"
        },
        {
          "color": "A",
          "total": 1,
          "id": "3-2-4"
        }
      ]
    ]
  },
  {
    "name": "夜市兩攤半",
    "short": "夜市兩",
    "note": "先讀前後排的剩餘載量；等外緣的隊伍也會佔住暫存位。",
    "rows": [
      "AA..DD..",
      "ABA.DCD.",
      "ABA.DCD.",
      "AAA.DDD.",
      ".BBBBBB.",
      ".BCCCCB.",
      ".BCDDCB.",
      ".BCCCCB.",
      ".BBBBBB.",
      "..AA...."
    ],
    "width": 8,
    "height": 10,
    "pixels": [
      "A",
      "A",
      null,
      null,
      "D",
      "D",
      null,
      null,
      "A",
      "B",
      "A",
      null,
      "D",
      "C",
      "D",
      null,
      "A",
      "B",
      "A",
      null,
      "D",
      "C",
      "D",
      null,
      "A",
      "A",
      "A",
      null,
      "D",
      "D",
      "D",
      null,
      null,
      "B",
      "B",
      "B",
      "B",
      "B",
      "B",
      null,
      null,
      "B",
      "C",
      "C",
      "C",
      "C",
      "B",
      null,
      null,
      "B",
      "C",
      "D",
      "D",
      "C",
      "B",
      null,
      null,
      "B",
      "C",
      "C",
      "C",
      "C",
      "B",
      null,
      null,
      "B",
      "B",
      "B",
      "B",
      "B",
      "B",
      null,
      null,
      null,
      "A",
      "A",
      null,
      null,
      null,
      null
    ],
    "queues": [
      [
        {
          "color": "D",
          "total": 1,
          "id": "4-0-0"
        },
        {
          "color": "A",
          "total": 1,
          "id": "4-0-1"
        },
        {
          "color": "D",
          "total": 1,
          "id": "4-0-2"
        },
        {
          "color": "A",
          "total": 1,
          "id": "4-0-3"
        },
        {
          "color": "C",
          "total": 1,
          "id": "4-0-4"
        },
        {
          "color": "D",
          "total": 8,
          "id": "4-0-5"
        }
      ],
      [
        {
          "color": "C",
          "total": 9,
          "id": "4-1-0"
        },
        {
          "color": "C",
          "total": 1,
          "id": "4-1-1"
        },
        {
          "color": "B",
          "total": 1,
          "id": "4-1-2"
        },
        {
          "color": "C",
          "total": 1,
          "id": "4-1-3"
        },
        {
          "color": "B",
          "total": 17,
          "id": "4-1-4"
        }
      ],
      [
        {
          "color": "B",
          "total": 1,
          "id": "4-2-0"
        },
        {
          "color": "A",
          "total": 8,
          "id": "4-2-1"
        },
        {
          "color": "B",
          "total": 1,
          "id": "4-2-2"
        },
        {
          "color": "D",
          "total": 1,
          "id": "4-2-3"
        },
        {
          "color": "A",
          "total": 1,
          "id": "4-2-4"
        }
      ]
    ]
  },
  {
    "name": "山城階梯間",
    "short": "山城階",
    "note": "先讀前後排的剩餘載量；等外緣的隊伍也會佔住暫存位。",
    "rows": [
      "AAAA....",
      "ABBA....",
      "ABCAAA..",
      "ABCCBA..",
      "AADDBAA.",
      "..ADDBA.",
      "..ABBBA.",
      "..AAAAD.",
      "....DCD.",
      "....DDD."
    ],
    "width": 8,
    "height": 10,
    "pixels": [
      "A",
      "A",
      "A",
      "A",
      null,
      null,
      null,
      null,
      "A",
      "B",
      "B",
      "A",
      null,
      null,
      null,
      null,
      "A",
      "B",
      "C",
      "A",
      "A",
      "A",
      null,
      null,
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      null,
      null,
      "A",
      "A",
      "D",
      "D",
      "B",
      "A",
      "A",
      null,
      null,
      null,
      "A",
      "D",
      "D",
      "B",
      "A",
      null,
      null,
      null,
      "A",
      "B",
      "B",
      "B",
      "A",
      null,
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      "D",
      null,
      null,
      null,
      null,
      null,
      "D",
      "C",
      "D",
      null,
      null,
      null,
      null,
      null,
      "D",
      "D",
      "D",
      null
    ],
    "queues": [
      [
        {
          "color": "D",
          "total": 1,
          "id": "5-0-0"
        },
        {
          "color": "D",
          "total": 1,
          "id": "5-0-1"
        },
        {
          "color": "D",
          "total": 7,
          "id": "5-0-2"
        },
        {
          "color": "D",
          "total": 1,
          "id": "5-0-3"
        },
        {
          "color": "C",
          "total": 1,
          "id": "5-0-4"
        },
        {
          "color": "A",
          "total": 1,
          "id": "5-0-5"
        }
      ],
      [
        {
          "color": "A",
          "total": 1,
          "id": "5-1-0"
        },
        {
          "color": "B",
          "total": 1,
          "id": "5-1-1"
        },
        {
          "color": "C",
          "total": 1,
          "id": "5-1-2"
        },
        {
          "color": "A",
          "total": 1,
          "id": "5-1-3"
        },
        {
          "color": "C",
          "total": 1,
          "id": "5-1-4"
        }
      ],
      [
        {
          "color": "C",
          "total": 1,
          "id": "5-2-0"
        },
        {
          "color": "B",
          "total": 1,
          "id": "5-2-1"
        },
        {
          "color": "B",
          "total": 1,
          "id": "5-2-2"
        },
        {
          "color": "B",
          "total": 7,
          "id": "5-2-3"
        },
        {
          "color": "A",
          "total": 21,
          "id": "5-2-4"
        }
      ]
    ]
  },
  {
    "name": "茶壺回流口",
    "short": "茶壺回",
    "note": "先讀前後排的剩餘載量；等外緣的隊伍也會佔住暫存位。",
    "rows": [
      "..AAAA..",
      ".ABBBBA.",
      "AABCCBAA",
      "AABDCB.A",
      "AABDCB.A",
      "AABCCBAA",
      ".ABBBBA.",
      "..AAAA..",
      "...DD...",
      "..DDDD.."
    ],
    "width": 8,
    "height": 10,
    "pixels": [
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      null,
      null,
      null,
      "A",
      "B",
      "B",
      "B",
      "B",
      "A",
      null,
      "A",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      "A",
      "A",
      "A",
      "B",
      "D",
      "C",
      "B",
      null,
      "A",
      "A",
      "A",
      "B",
      "D",
      "C",
      "B",
      null,
      "A",
      "A",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      "A",
      null,
      "A",
      "B",
      "B",
      "B",
      "B",
      "A",
      null,
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      null,
      null,
      null,
      null,
      null,
      "D",
      "D",
      null,
      null,
      null,
      null,
      null,
      "D",
      "D",
      "D",
      "D",
      null,
      null
    ],
    "queues": [
      [
        {
          "color": "D",
          "total": 1,
          "id": "6-0-0"
        },
        {
          "color": "C",
          "total": 3,
          "id": "6-0-1"
        },
        {
          "color": "D",
          "total": 1,
          "id": "6-0-2"
        },
        {
          "color": "D",
          "total": 5,
          "id": "6-0-3"
        },
        {
          "color": "B",
          "total": 1,
          "id": "6-0-4"
        },
        {
          "color": "B",
          "total": 13,
          "id": "6-0-5"
        }
      ],
      [
        {
          "color": "C",
          "total": 1,
          "id": "6-1-0"
        },
        {
          "color": "C",
          "total": 1,
          "id": "6-1-1"
        },
        {
          "color": "B",
          "total": 1,
          "id": "6-1-2"
        },
        {
          "color": "A",
          "total": 1,
          "id": "6-1-3"
        },
        {
          "color": "D",
          "total": 1,
          "id": "6-1-4"
        }
      ],
      [
        {
          "color": "B",
          "total": 1,
          "id": "6-2-0"
        },
        {
          "color": "A",
          "total": 1,
          "id": "6-2-1"
        },
        {
          "color": "A",
          "total": 1,
          "id": "6-2-2"
        },
        {
          "color": "C",
          "total": 1,
          "id": "6-2-3"
        },
        {
          "color": "A",
          "total": 23,
          "id": "6-2-4"
        }
      ]
    ]
  },
  {
    "name": "便當隔板戰",
    "short": "便當隔",
    "note": "先讀前後排的剩餘載量；等外緣的隊伍也會佔住暫存位。",
    "rows": [
      "AAAAAAAA",
      "ABBBACCA",
      "ABDBACDA",
      "ABBBACCA",
      "AAAAAAAA",
      "ADDABBBA",
      "ADCABCBA",
      "ADDABBBA",
      "AAAAAAAA"
    ],
    "width": 8,
    "height": 9,
    "pixels": [
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "B",
      "B",
      "B",
      "A",
      "C",
      "C",
      "A",
      "A",
      "B",
      "D",
      "B",
      "A",
      "C",
      "D",
      "A",
      "A",
      "B",
      "B",
      "B",
      "A",
      "C",
      "C",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "D",
      "D",
      "A",
      "B",
      "B",
      "B",
      "A",
      "A",
      "D",
      "C",
      "A",
      "B",
      "C",
      "B",
      "A",
      "A",
      "D",
      "D",
      "A",
      "B",
      "B",
      "B",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A",
      "A"
    ],
    "queues": [
      [
        {
          "color": "A",
          "total": 1,
          "id": "7-0-0"
        },
        {
          "color": "A",
          "total": 1,
          "id": "7-0-1"
        },
        {
          "color": "C",
          "total": 1,
          "id": "7-0-2"
        },
        {
          "color": "A",
          "total": 1,
          "id": "7-0-3"
        },
        {
          "color": "B",
          "total": 13,
          "id": "7-0-4"
        },
        {
          "color": "C",
          "total": 1,
          "id": "7-0-5"
        }
      ],
      [
        {
          "color": "B",
          "total": 1,
          "id": "7-1-0"
        },
        {
          "color": "B",
          "total": 1,
          "id": "7-1-1"
        },
        {
          "color": "D",
          "total": 1,
          "id": "7-1-2"
        },
        {
          "color": "A",
          "total": 39,
          "id": "7-1-3"
        },
        {
          "color": "B",
          "total": 1,
          "id": "7-1-4"
        }
      ],
      [
        {
          "color": "D",
          "total": 1,
          "id": "7-2-0"
        },
        {
          "color": "D",
          "total": 1,
          "id": "7-2-1"
        },
        {
          "color": "C",
          "total": 4,
          "id": "7-2-2"
        },
        {
          "color": "D",
          "total": 4,
          "id": "7-2-3"
        },
        {
          "color": "C",
          "total": 1,
          "id": "7-2-4"
        }
      ]
    ]
  },
  {
    "name": "螢火巷繞道",
    "short": "螢火巷",
    "note": "先讀前後排的剩餘載量；等外緣的隊伍也會佔住暫存位。",
    "rows": [
      "AA...DDD",
      "ABA..DCD",
      "ABAAAA.D",
      "ABCCBA.D",
      "AAADBA.D",
      "..ADBAAD",
      "..ABCCBD",
      "..ABBBBD",
      "..AAAAAD",
      "....DDDD"
    ],
    "width": 8,
    "height": 10,
    "pixels": [
      "A",
      "A",
      null,
      null,
      null,
      "D",
      "D",
      "D",
      "A",
      "B",
      "A",
      null,
      null,
      "D",
      "C",
      "D",
      "A",
      "B",
      "A",
      "A",
      "A",
      "A",
      null,
      "D",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      null,
      "D",
      "A",
      "A",
      "A",
      "D",
      "B",
      "A",
      null,
      "D",
      null,
      null,
      "A",
      "D",
      "B",
      "A",
      "A",
      "D",
      null,
      null,
      "A",
      "B",
      "C",
      "C",
      "B",
      "D",
      null,
      null,
      "A",
      "B",
      "B",
      "B",
      "B",
      "D",
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      "A",
      "D",
      null,
      null,
      null,
      null,
      "D",
      "D",
      "D",
      "D"
    ],
    "queues": [
      [
        {
          "color": "C",
          "total": 1,
          "id": "8-0-0"
        },
        {
          "color": "A",
          "total": 1,
          "id": "8-0-1"
        },
        {
          "color": "B",
          "total": 1,
          "id": "8-0-2"
        },
        {
          "color": "D",
          "total": 1,
          "id": "8-0-3"
        },
        {
          "color": "B",
          "total": 9,
          "id": "8-0-4"
        },
        {
          "color": "A",
          "total": 22,
          "id": "8-0-5"
        }
      ],
      [
        {
          "color": "B",
          "total": 1,
          "id": "8-1-0"
        },
        {
          "color": "B",
          "total": 1,
          "id": "8-1-1"
        },
        {
          "color": "A",
          "total": 1,
          "id": "8-1-2"
        },
        {
          "color": "C",
          "total": 1,
          "id": "8-1-3"
        },
        {
          "color": "C",
          "total": 2,
          "id": "8-1-4"
        }
      ],
      [
        {
          "color": "A",
          "total": 1,
          "id": "8-2-0"
        },
        {
          "color": "D",
          "total": 1,
          "id": "8-2-1"
        },
        {
          "color": "D",
          "total": 1,
          "id": "8-2-2"
        },
        {
          "color": "C",
          "total": 1,
          "id": "8-2-3"
        },
        {
          "color": "D",
          "total": 15,
          "id": "8-2-4"
        }
      ]
    ]
  },
  {
    "name": "城門最後車",
    "short": "城門最",
    "note": "先讀前後排的剩餘載量；等外緣的隊伍也會佔住暫存位。",
    "rows": [
      "..AAAA..",
      ".ABBBBA.",
      "AABCCBAA",
      "AABDCBAA",
      "AAADDAAA",
      "AACDDCAA",
      "AACBBCAA",
      "AACBBCAA",
      ".ACCCCA.",
      "..AAAA.."
    ],
    "width": 8,
    "height": 10,
    "pixels": [
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      null,
      null,
      null,
      "A",
      "B",
      "B",
      "B",
      "B",
      "A",
      null,
      "A",
      "A",
      "B",
      "C",
      "C",
      "B",
      "A",
      "A",
      "A",
      "A",
      "B",
      "D",
      "C",
      "B",
      "A",
      "A",
      "A",
      "A",
      "A",
      "D",
      "D",
      "A",
      "A",
      "A",
      "A",
      "A",
      "C",
      "D",
      "D",
      "C",
      "A",
      "A",
      "A",
      "A",
      "C",
      "B",
      "B",
      "C",
      "A",
      "A",
      "A",
      "A",
      "C",
      "B",
      "B",
      "C",
      "A",
      "A",
      null,
      "A",
      "C",
      "C",
      "C",
      "C",
      "A",
      null,
      null,
      null,
      "A",
      "A",
      "A",
      "A",
      null,
      null
    ],
    "queues": [
      [
        {
          "color": "D",
          "total": 1,
          "id": "9-0-0"
        },
        {
          "color": "A",
          "total": 1,
          "id": "9-0-1"
        },
        {
          "color": "A",
          "total": 1,
          "id": "9-0-2"
        },
        {
          "color": "C",
          "total": 1,
          "id": "9-0-3"
        },
        {
          "color": "B",
          "total": 1,
          "id": "9-0-4"
        },
        {
          "color": "D",
          "total": 1,
          "id": "9-0-5"
        }
      ],
      [
        {
          "color": "C",
          "total": 10,
          "id": "9-1-0"
        },
        {
          "color": "A",
          "total": 1,
          "id": "9-1-1"
        },
        {
          "color": "B",
          "total": 9,
          "id": "9-1-2"
        },
        {
          "color": "B",
          "total": 1,
          "id": "9-1-3"
        },
        {
          "color": "C",
          "total": 1,
          "id": "9-1-4"
        }
      ],
      [
        {
          "color": "B",
          "total": 1,
          "id": "9-2-0"
        },
        {
          "color": "C",
          "total": 1,
          "id": "9-2-1"
        },
        {
          "color": "D",
          "total": 1,
          "id": "9-2-2"
        },
        {
          "color": "D",
          "total": 2,
          "id": "9-2-3"
        },
        {
          "color": "A",
          "total": 35,
          "id": "9-2-4"
        }
      ]
    ]
  }
];

/* VRN invoice / receipt – same design as the Work App invoice */
(function(){
var __m={};function __req(n){n=n.split("/").pop().replace(".js","");var o=__m[n];if(!o.l){var m={exports:{}};o.f(m,m.exports);o.v=m.exports;o.l=1}return o.v}
__m["QR8bitByte"]={f:function(module,exports){var QRMode = __req('./QRMode');

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

module.exports = QR8bitByte;

}};
__m["QRBitBuffer"]={f:function(module,exports){function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	
	getLengthInBits : function() {
		return this.length;
	},
	
	putBit : function(bit) {
	
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
	
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
	
		this.length++;
	}
};

module.exports = QRBitBuffer;

}};
__m["QRErrorCorrectLevel"]={f:function(module,exports){module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};


}};
__m["QRMaskPattern"]={f:function(module,exports){module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

}};
__m["QRMath"]={f:function(module,exports){var QRMath = {

	glog : function(n) {
	
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		
		return QRMath.LOG_TABLE[n];
	},
	
	gexp : function(n) {
	
		while (n < 0) {
			n += 255;
		}
	
		while (n >= 256) {
			n -= 255;
		}
	
		return QRMath.EXP_TABLE[n];
	},
	
	EXP_TABLE : new Array(256),
	
	LOG_TABLE : new Array(256)

};
	
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

module.exports = QRMath;

}};
__m["QRMode"]={f:function(module,exports){module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

}};
__m["QRPolynomial"]={f:function(module,exports){var QRMath = __req('./QRMath');

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
		throw new Error(num.length + "/" + shift);
	}

	var offset = 0;

	while (offset < num.length && num[offset] === 0) {
		offset++;
	}

	this.num = new Array(num.length - offset + shift);
	for (var i = 0; i < num.length - offset; i++) {
		this.num[i] = num[i + offset];
	}
}

QRPolynomial.prototype = {

	get : function(index) {
		return this.num[index];
	},
	
	getLength : function() {
		return this.num.length;
	},
	
	multiply : function(e) {
	
		var num = new Array(this.getLength() + e.getLength() - 1);
	
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
	
		return new QRPolynomial(num, 0);
	},
	
	mod : function(e) {
	
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
	
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
	
		var num = new Array(this.getLength() );
		
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
	
		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

module.exports = QRPolynomial;

}};
__m["QRRSBlock"]={f:function(module,exports){var QRErrorCorrectLevel = __req('./QRErrorCorrectLevel');

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
}

QRRSBlock.RS_BLOCK_TABLE = [

	// L
	// M
	// Q
	// H

	// 1
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],
	
	// 2
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],

	// 3
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],

	// 4		
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],
	
	// 5
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],
	
	// 6
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],
	
	// 7		
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],
	
	// 8
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],
	
	// 9
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],
	
	// 10		
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],

	// 11
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],

	// 12
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],

	// 13
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],

	// 14
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],

	// 15
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12],

	// 16
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],

	// 17
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],

	// 18
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],

	// 19
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],

	// 20
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],

	// 21
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],

	// 22
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],

	// 23
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],

	// 24
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],

	// 25
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],

	// 26
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],

	// 27
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],

	// 28
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],

	// 29
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],

	// 30
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],

	// 31
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],

	// 32
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],

	// 33
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],

	// 34
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],

	// 35
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],

	// 36
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],

	// 37
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],

	// 38
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],

	// 39
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],

	// 40
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16]
];

QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
	
	var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
	
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;
	
	var list = [];
	
	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );	
		}
	}
	
	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

module.exports = QRRSBlock;

}};
__m["QRUtil"]={f:function(module,exports){var QRMode = __req('./QRMode');
var QRPolynomial = __req('./QRPolynomial');
var QRMath = __req('./QRMath');
var QRMaskPattern = __req('./QRMaskPattern');

var QRUtil = {

    PATTERN_POSITION_TABLE : [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],        
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
    ],

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );    
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );    
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {
        
        switch (maskPattern) {
            
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {
        
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0; 
        var col = 0;

        
        // LEVEL1
        
        for (row = 0; row < moduleCount; row++) {

            for (col = 0; col < moduleCount; col++) {

                var sameCount = 0;
                var dark = qrCode.isDark(row, col);

                for (var r = -1; r <= 1; r++) {

                    if (row + r < 0 || moduleCount <= row + r) {
                        continue;
                    }

                    for (var c = -1; c <= 1; c++) {

                        if (col + c < 0 || moduleCount <= col + c) {
                            continue;
                        }

                        if (r === 0 && c === 0) {
                            continue;
                        }

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) && 
                        !qrCode.isDark(row, col + 1) && 
                         qrCode.isDark(row, col + 2) && 
                         qrCode.isDark(row, col + 3) && 
                         qrCode.isDark(row, col + 4) && 
                        !qrCode.isDark(row, col + 5) && 
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4
        
        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }
        
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;       
    }

};

module.exports = QRUtil;

}};
__m["index"]={f:function(module,exports){//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of 
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------

var QR8bitByte = __req('./QR8bitByte');
var QRUtil = __req('./QRUtil');
var QRPolynomial = __req('./QRPolynomial');
var QRRSBlock = __req('./QRRSBlock');
var QRBitBuffer = __req('./QRBitBuffer');

function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {
	
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},
	
	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
			var typeNumber = 1;
			for (typeNumber = 1; typeNumber < 40; typeNumber++) {
				var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);

				var buffer = new QRBitBuffer();
				var totalDataCount = 0;
				for (var i = 0; i < rsBlocks.length; i++) {
					totalDataCount += rsBlocks[i].dataCount;
				}

				for (var x = 0; x < this.dataList.length; x++) {
					var data = this.dataList[x];
					buffer.put(data.mode, 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	
	makeImpl : function(test, maskPattern) {
		
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		
		for (var row = 0; row < this.moduleCount; row++) {
			
			this.modules[row] = new Array(this.moduleCount);
			
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
			}
		}
	
		this.setupPositionProbePattern(0, 0);
		this.setupPositionProbePattern(this.moduleCount - 7, 0);
		this.setupPositionProbePattern(0, this.moduleCount - 7);
		this.setupPositionAdjustPattern();
		this.setupTimingPattern();
		this.setupTypeInfo(test, maskPattern);
		
		if (this.typeNumber >= 7) {
			this.setupTypeNumber(test);
		}
	
		if (this.dataCache === null) {
			this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
		}
	
		this.mapData(this.dataCache, maskPattern);
	},

	setupPositionProbePattern : function(row, col)  {
		
		for (var r = -1; r <= 7; r++) {
			
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			
			for (var c = -1; c <= 7; c++) {
				
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) || 
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) || 
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}		
		}		
	},
	
	getBestMaskPattern : function() {
	
		var minLostPoint = 0;
		var pattern = 0;
	
		for (var i = 0; i < 8; i++) {
			
			this.makeImpl(true, i);
	
			var lostPoint = QRUtil.getLostPoint(this);
	
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
	
		return pattern;
	},
	
	createMovieClip : function(target_mc, instance_name, depth) {
	
		var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
		var cs = 1;
	
		this.make();

		for (var row = 0; row < this.modules.length; row++) {
			
			var y = row * cs;
			
			for (var col = 0; col < this.modules[row].length; col++) {
	
				var x = col * cs;
				var dark = this.modules[row][col];
			
				if (dark) {
					qr_mc.beginFill(0, 100);
					qr_mc.moveTo(x, y);
					qr_mc.lineTo(x + cs, y);
					qr_mc.lineTo(x + cs, y + cs);
					qr_mc.lineTo(x, y + cs);
					qr_mc.endFill();
				}
			}
		}
		
		return qr_mc;
	},

	setupTimingPattern : function() {
		
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
	
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	
	setupPositionAdjustPattern : function() {
	
		var pos = QRUtil.getPatternPosition(this.typeNumber);
		
		for (var i = 0; i < pos.length; i++) {
		
			for (var j = 0; j < pos.length; j++) {
			
				var row = pos[i];
				var col = pos[j];
				
				if (this.modules[row][col] !== null) {
					continue;
				}
				
				for (var r = -2; r <= 2; r++) {
				
					for (var c = -2; c <= 2; c++) {
					
						if (Math.abs(r) === 2 || 
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	
	setupTypeNumber : function(test) {
	
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
	
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
	
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	
	setupTypeInfo : function(test, maskPattern) {
	
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
	
		// vertical		
		for (var v = 0; v < 15; v++) {
	
			mod = (!test && ( (bits >> v) & 1) === 1);
	
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
	
		// horizontal
		for (var h = 0; h < 15; h++) {
	
			mod = (!test && ( (bits >> h) & 1) === 1);
			
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
	
		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);
	
	},
	
	mapData : function(data, maskPattern) {
		
		var inc = -1;
		var row = this.moduleCount - 1;
		var bitIndex = 7;
		var byteIndex = 0;
		
		for (var col = this.moduleCount - 1; col > 0; col -= 2) {
	
			if (col === 6) col--;
	
			while (true) {
	
				for (var c = 0; c < 2; c++) {
					
					if (this.modules[row][col - c] === null) {
						
						var dark = false;
	
						if (byteIndex < data.length) {
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
						}
	
						var mask = QRUtil.getMask(maskPattern, row, col - c);
	
						if (mask) {
							dark = !dark;
						}
						
						this.modules[row][col - c] = dark;
						bitIndex--;
	
						if (bitIndex === -1) {
							byteIndex++;
							bitIndex = 7;
						}
					}
				}
								
				row += inc;
	
				if (row < 0 || this.moduleCount <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}
		
	}

};

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	
	var buffer = new QRBitBuffer();
	
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" + 
            buffer.getLengthInBits() + 
            ">" +  
            totalDataCount * 8 + 
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
	while (true) {
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD0, 8);
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD1, 8);
	}

	return QRCode.createBytes(buffer, rsBlocks);
};

QRCode.createBytes = function(buffer, rsBlocks) {

	var offset = 0;
	
	var maxDcCount = 0;
	var maxEcCount = 0;
	
	var dcdata = new Array(rsBlocks.length);
	var ecdata = new Array(rsBlocks.length);
	
	for (var r = 0; r < rsBlocks.length; r++) {

		var dcCount = rsBlocks[r].dataCount;
		var ecCount = rsBlocks[r].totalCount - dcCount;

		maxDcCount = Math.max(maxDcCount, dcCount);
		maxEcCount = Math.max(maxEcCount, ecCount);
		
		dcdata[r] = new Array(dcCount);
		
		for (var i = 0; i < dcdata[r].length; i++) {
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
		}

	}
	
	var totalCodeCount = 0;
	for (var y = 0; y < rsBlocks.length; y++) {
		totalCodeCount += rsBlocks[y].totalCount;
	}

	var data = new Array(totalCodeCount);
	var index = 0;

	for (var z = 0; z < maxDcCount; z++) {
		for (var s = 0; s < rsBlocks.length; s++) {
			if (z < dcdata[s].length) {
				data[index++] = dcdata[s][z];
			}
		}
	}

	for (var xx = 0; xx < maxEcCount; xx++) {
		for (var t = 0; t < rsBlocks.length; t++) {
			if (xx < ecdata[t].length) {
				data[index++] = ecdata[t][xx];
			}
		}
	}

	return data;

};

module.exports = QRCode;

}};
function qrModules(t){var q=new (__req("index"))(-1,__req("QRErrorCorrectLevel").M);q.addData(t);q.make();return q.modules}
const inWords=n=>{n=Math.round(+n||0);if(!n)return 'Zero';const o=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],t=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];const two=k=>k<20?o[k]:t[Math.floor(k/10)]+(k%10?' '+o[k%10]:'');const parts=[[10000000,'Crore'],[100000,'Lakh'],[1000,'Thousand'],[100,'Hundred']];let r='';parts.forEach(q=>{if(n>=q[0]){r+=two(Math.floor(n/q[0]))+' '+q[1]+' ';n%=q[0]}});if(n)r+=two(n);return r.trim()};
function pdfFromJpeg(j,w,h){const enc=new TextEncoder(),ch=[],off=[];let len=0;const add=d=>{const u=typeof d==='string'?enc.encode(d):d;ch.push(u);len+=u.length};
  const obj=(n,body)=>{off[n]=len;add(n+' 0 obj\n');add(body);add('\nendobj\n')};
  add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  off[4]=len;add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.length+' >>\nstream\n');add(j);add('\nendstream\nendobj\n');
  const c='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';obj(5,'<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream');
  const xr=len;let x='xref\n0 6\n0000000000 65535 f \n';for(let i=1;i<=5;i++)x+=String(off[i]).padStart(10,'0')+' 00000 n \n';add(x+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
  const out=new Uint8Array(len);let p=0;ch.forEach(u=>{out.set(u,p);p+=u.length});return out}
const LOGO='data:image/png;base64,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';
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const dmy=d=>String(d||'').split('-').reverse().join('-');
const ymd2=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function vrnInvoice(o,ITEMS,UPI,RC,done){
 const today=()=>ymd2(new Date()),ymd=ymd2,recv=o=>o.paid?(+o.amount||0):(+o.recv||0),rem=o=>Math.max(0,(+o.amount||0)-recv(o));
 const orderNo=o=>o.ono?'VRN-'+String(o.ono).padStart(4,'0'):'#'+String(o.id).slice(-4).toUpperCase(),invNo=o=>'INV-'+orderNo(o).replace(/\D/g,'').padStart(4,'0');
 const im=new Image();im.onerror=()=>done(null);im.onload=()=>{
 const W=1240,H=1754,P=80,c=document.createElement('canvas'),x=c.getContext('2d'),P0=[o.product,o.kind,o.amount,[]];
  c.width=W;c.height=H;x.fillStyle='#fff';x.fillRect(0,0,W,H);
  const NV='#05166E',GR='#2A8C09',TX='#1E2433',MU='#5A6275',LN='#C9D0DE',BG='#F3F6FB';
  const T=(t,px,py,f,col,al)=>{x.font=f;x.fillStyle=col||TX;x.textAlign=al||'left';x.fillText(t,px,py)};
  const items=ITEMS.slice();
  const money2=n=>'Rs. '+Number(n||0).toLocaleString('en-IN')+'.00';
  x.fillStyle=NV;x.fillRect(0,0,W,22);x.fillStyle='#36AA0B';x.fillRect(0,22,W,8);
  const lh2=150,lw=im.width*lh2/im.height;x.drawImage(im,P,70,lw,lh2);
  T('VRN Digital Marketing',W-P,110,'bold 38px sans-serif',NV,'right');T('Pragati IT Park, Opp. AR Mall, VIP Road, Mota Varachha, Surat',W-P,150,'23px sans-serif',MU,'right');T('Phone: +91 83068 95861',W-P,186,'26px sans-serif',MU,'right');T('Email: vrninfo7@gmail.com',W-P,222,'26px sans-serif',MU,'right');
  x.fillStyle=LN;x.fillRect(P,262,W-2*P,2);
  T(RC?'RECEIPT':'INVOICE',P,350,'bold 80px sans-serif',NV);
  const pd=rem(o)===0;x.save();x.translate(W-P-170,320);x.rotate(-0.12);x.strokeStyle=RC||pd?GR:'#C0392B';x.fillStyle=x.strokeStyle;x.lineWidth=7;x.strokeRect(-150,-48,300,96);x.font='bold 54px sans-serif';x.textAlign='center';x.fillText(RC||pd?'PAID':'UNPAID',0,19);x.restore();
  x.fillStyle=BG;x.fillRect(P,400,(W-2*P)/2-15,200);x.fillRect(W/2+15,400,(W-2*P)/2-15,200);
  T('BILLED TO',P+24,444,'bold 24px sans-serif',GR);T(String(o.client||'').slice(0,28),P+24,494,'bold 34px sans-serif',TX);T(String(o.business||''),P+24,534,'26px sans-serif',MU);T('WhatsApp: '+(o.phone||''),P+24,574,'26px sans-serif',MU);
  const mx=W/2+39,mr=W-P-24;T(RC?'RECEIPT DETAILS':'INVOICE DETAILS',mx,444,'bold 24px sans-serif',GR);
  (RC?[['Receipt No.',invNo(o)+'-R'+(RC.i+1)],['Payment Date',dmy(ymd(new Date(RC.p.at)))],['Order No.',orderNo(o)],['Invoice No.',invNo(o)]]:[['Invoice No.',invNo(o)],['Invoice Date',dmy(today())],['Order No.',orderNo(o)],['Due Date',pd?'—':dmy(o.dueDate||today())]]).forEach((r,i)=>{T(r[0],mx,486+i*34,'25px sans-serif',MU);T(r[1],mr,486+i*34,'bold 25px sans-serif',TX,'right')});
  let y=650;x.fillStyle=NV;x.fillRect(P,y,W-2*P,64);
  T('#',P+20,y+42,'bold 26px sans-serif','#fff');T('DESCRIPTION',P+80,y+42,'bold 26px sans-serif','#fff');T('QTY',W-P-400,y+42,'bold 26px sans-serif','#fff','center');T('RATE',W-P-250,y+42,'bold 26px sans-serif','#fff','right');T('AMOUNT',W-P-20,y+42,'bold 26px sans-serif','#fff','right');
  y+=64;const rowH=60+Math.max(1,items.length)*34+20;
  x.fillStyle=BG;x.fillRect(P,y,W-2*P,rowH);
  T('1',P+20,y+44,'28px sans-serif');T(o.product+(o.kind==='monthly'?' (Month '+(o.months||1)+')':''),P+80,y+44,'bold 30px sans-serif',NV);T('1',W-P-400,y+44,'28px sans-serif',TX,'center');T(money2(o.amount).replace('.00',''),W-P-250,y+44,'28px sans-serif',TX,'right');T(money2(o.amount).replace('.00',''),W-P-20,y+44,'bold 28px sans-serif',TX,'right');
  (items.length?items:['Service as per order']).forEach((t,i)=>T('•  '+t,P+80,y+88+i*34,'24px sans-serif',MU));
  y+=rowH;x.strokeStyle=LN;x.lineWidth=2;x.strokeRect(P,650,W-2*P,y-650);
  y+=50;const tl=W/2+60,tr=W-P-20;
  const row=(a,b,col,bold,big)=>{T(a,tl,y,(bold?'bold ':'')+(big?'32px':'28px')+' sans-serif',TX);T(b,tr,y,(bold?'bold ':'')+(big?'32px':'28px')+' sans-serif',col||TX,'right');y+=big?58:46};
  if(RC){row('Invoice Total',money2(o.amount));row('This payment',money2(RC.p.amt),GR);}else{row('Sub Total',money2(o.amount));row('Received',money2(recv(o)),GR);}y+=14;x.fillStyle=NV;x.fillRect(tl-20,y-38,W-P-tl+20,64);T('Balance Due',tl,y+6,'bold 32px sans-serif','#fff');T(money2(rem(o)),tr,y+6,'bold 32px sans-serif','#fff','right');y+=76;
  T('Amount in words:',P,y-120,'bold 24px sans-serif',MU);const wd='Rupees '+inWords(RC?RC.p.amt:o.amount)+' Only';x.font='26px sans-serif';
  let ln='',yy=y-84;wd.split(' ').forEach(w=>{const t=ln?ln+' '+w:w;if(x.measureText(t).width>W/2-P-30){T(ln,P,yy,'26px sans-serif');yy+=34;ln=w}else ln=t});T(ln,P,yy,'26px sans-serif');
  y=Math.max(y,yy+50)+30;x.fillStyle=LN;x.fillRect(P,y,W-2*P,2);y+=48;
  T('PAYMENT DETAILS',P,y,'bold 26px sans-serif',GR);
  if(rem(o)>0&&UPI&&!RC){try{const u=UPI,t='upi://pay?pa='+encodeURIComponent(u)+'&pn='+encodeURIComponent('VRN Digital Marketing')+'&am='+rem(o)+'&cu=INR&tn='+encodeURIComponent(invNo(o)),m=qrModules(t),n=m.length,sz=Math.floor(260/n),qx=P,qy=y+24;x.fillStyle='#fff';x.fillRect(qx-8,qy-8,n*sz+16,n*sz+16);x.strokeStyle=LN;x.strokeRect(qx-8,qy-8,n*sz+16,n*sz+16);x.fillStyle='#000';for(let a=0;a<n;a++)for(let b2=0;b2<n;b2++)if(m[a][b2])x.fillRect(qx+b2*sz,qy+a*sz,sz,sz);
    const tx=qx+n*sz+50;T('Scan to pay '+money2(rem(o)).replace('.00',''),tx,qy+36,'bold 30px sans-serif',NV);T('UPI ID: '+u,tx,qy+82,'26px sans-serif',TX);T('Account name: VRN Digital Marketing',tx,qy+120,'26px sans-serif',MU);T('Please mention '+invNo(o)+' while paying.',tx,qy+158,'24px sans-serif',MU);y=qy+n*sz+40}catch(e){y+=40}}
  else{T(RC?'Payment received. Thank you!':pd?'Payment received in full. Thank you!':'Please pay the balance by the due date.',P,y+44,'28px sans-serif',pd?GR:TX);y+=80}
  const sy=Math.max(y+40,1480);T('For VRN Digital Marketing',W-P,sy-90,'bold 26px sans-serif',NV,'right');x.fillStyle=TX;x.fillRect(W-P-320,sy-30,320,2);T('Authorised Signatory',W-P,sy+8,'24px sans-serif',MU,'right');
  T('Thank you for your business!',P,sy-10,'bold 30px sans-serif',NV);T('This is a computer-generated '+(RC?'receipt':'invoice')+'. All payments are non-refundable.',P,sy+30,'22px sans-serif',MU);
  x.fillStyle=NV;x.fillRect(0,H-96,W,96);x.fillStyle='#36AA0B';x.fillRect(0,H-100,W,6);T('VRN Digital Marketing  |  +91 83068 95861  |  vrninfo7@gmail.com  |  Instagram @vrndigitalmarketing',W/2,H-42,'bold 24px sans-serif','#fff','center');
  
 c.toBlob(async b=>{const buf=new Uint8Array(await b.arrayBuffer()),pdf=pdfFromJpeg(buf,W,H);done(new File([pdf],(RC?invNo(o)+'-R'+(RC.i+1):invNo(o))+'.pdf',{type:'application/pdf'}))},'image/jpeg',0.92)};im.src=LOGO}

window.vrnInvoice=vrnInvoice;
})();

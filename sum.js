function sum(a) {
    let total = a;
    
    function add(b) {
        total += b;
        return add;
    }
    
    // 重写 toString 方法，当函数被转换为字符串时返回数值
    add.toString = function() {
        return total;
    };
    
    // 重写 valueOf 方法，当函数参与数值运算时返回数值
    add.valueOf = function() {
        return total;
    };
    
    return add;
}

// 测试用例
console.log(sum(1)(2) == 3); // true
console.log(sum(1)(2)(3) == 6); // true
console.log(sum(5)(-1)(2) == 6); // true
console.log(sum(6)(-1)(-2)(-3) == 0); // true
console.log(sum(0)(1)(2)(3)(4)(5) == 15); // true

// 也可以直接输出结果（使用 + 操作符强制转换为数值）
console.log(+sum(1)(2)); // 3
console.log(+sum(1)(2)(3)); // 6
console.log(+sum(5)(-1)(2)); // 6
console.log(+sum(6)(-1)(-2)(-3)); // 0
console.log(+sum(0)(1)(2)(3)(4)(5)); // 15
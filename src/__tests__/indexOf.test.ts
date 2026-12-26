import assert from 'assert';
import { indexOf } from '..';

describe('IndexOf', () => {
  it('Behaves same with String.prototype.indexOf', () => {
    assert.strictEqual(
      indexOf('Blue Whale', 'Blue'),
      'Blue Whale'.indexOf('Blue'),
    );
    assert.strictEqual(
      indexOf('Blue Whale', 'Blute'),
      'Blue Whale'.indexOf('Blute'),
    );
    assert.strictEqual(
      indexOf('Blue Whale', 'Whale', 0),
      'Blue Whale'.indexOf('Whale', 0),
    );
    assert.strictEqual(
      indexOf('Blue Whale', 'Whale', 5),
      'Blue Whale'.indexOf('Whale', 5),
    );
    assert.strictEqual(
      indexOf('Blue Whale', 'Whale', 7),
      'Blue Whale'.indexOf('Whale', 7),
    );
    assert.strictEqual(
      indexOf('Blue Whale', 'Whale', 10),
      'Blue Whale'.indexOf('Whale', 10),
    );
    assert.strictEqual(
      indexOf('Blue Whale', ''),
      // @ts-ignore
      'Blue Whale'.indexOf('Blue', ''),
    );
    assert.strictEqual(
      indexOf('Blue Whale', '', 9),
      'Blue Whale'.indexOf('', 9),
    );
    assert.strictEqual(
      indexOf('Blue Whale', '', 10),
      'Blue Whale'.indexOf('', 10),
    );
    assert.strictEqual(
      indexOf('Blue Whale', '', 11),
      'Blue Whale'.indexOf('', 11),
    );
  });

  it('Indexof international text correctly', () => {
    assert.strictEqual(indexOf('Iñtërnâtiônàlizætiøn☃', 'âti'), 6);
    assert.strictEqual(indexOf('あ', 'あ'), 0);
    assert.strictEqual(indexOf('谢谢茄子', '茄子'), 2);
    assert.strictEqual(indexOf('سلام خوبی؟', 'م'), 3);
  });

  it('Indexof unicode text correctly', () => {
    assert.strictEqual(indexOf('社保了💦，谢谢🍆！', '💦'), 3);
    assert.strictEqual(indexOf('社保了💦，谢谢🍆！', '谢谢'), 5);
  });

  it('Indexof empty string', () => {
    assert.strictEqual(indexOf('', ''), ''.indexOf(''));
    assert.strictEqual(indexOf('', 'Blue'), ''.indexOf('Blue'));
  });

  it('Indexof unexpected arguments type correctly', () => {
    assert.strictEqual(
      // @ts-ignore
      indexOf('Blue Whale', null),
      // @ts-ignore
      'Blue Whale'.indexOf(null, ''),
    );
    assert.strictEqual(
      // @ts-ignore
      indexOf('Blue undefined Whale', undefined),
      // @ts-ignore
      'Blue undefined Whale'.indexOf(undefined),
    );
    assert.strictEqual(
      // @ts-ignore
      indexOf('Blue Whale', 'Whale', Object),
      // @ts-ignore
      'Blue Whale'.indexOf('Whale', Object),
    );
  });

  it('Throws an error if wrong arguments are specified.', () => {
    // @ts-ignore
    assert.throws(() => indexOf(1212), Error);
  });
});

describe('Overlapping grapheme matches', () => {
  it('resumes at a matching prefix and respects grapheme positions', () => {
    const unit = '👩🏽‍💻e\u0301';
    const text = unit.repeat(4) + '!';
    assert.strictEqual(indexOf(text, unit.repeat(3) + '!'), 2);
    assert.strictEqual(indexOf(text, unit, 1), 2);
    assert.strictEqual(indexOf(text, unit.repeat(3) + '!', 3), -1);
    assert.strictEqual(indexOf(text, '💻'), -1);
    assert.strictEqual(indexOf(text, 'e'), -1);
  });

  it('preserves position handling without scanning negative indices', () => {
    assert.strictEqual(indexOf('abc', 'a', -3), 0);
    assert.strictEqual(indexOf('abc', 'a', -0), -0);
    assert.strictEqual(indexOf('abc', 'b', 0.5), -1);
    assert.strictEqual(indexOf('abc', 'c', Number.EPSILON), 2);
    assert.strictEqual(indexOf('abc', '', -2), -2);
    assert.strictEqual(indexOf('abc', '', 1.5), 1.5);
  });

  it.each([32, 64, 128])('bounds token reads for %i graphemes', (size) => {
    const text = '🍐'.repeat(size);
    const pattern = '🍐'.repeat(size / 2) + '!';
    let reads = 0;
    // Count work on both token arrays independently of wall-clock speed.
    const match = String.prototype.match;
    const spy = jest
      .spyOn(String.prototype, 'match')
      .mockImplementation(function (this: string, regex) {
        const tokens = match.call(this, regex);
        if (!tokens) return null;
        return new Proxy(tokens, {
          get(target, key, receiver) {
            if (typeof key === 'string' && key !== 'length') {
              assert.ok(++reads <= 12 * size, 'Exceeded token read budget');
            }
            return Reflect.get(target, key, receiver);
          },
        });
      });
    try {
      assert.strictEqual(indexOf(text, pattern), -1);
      assert.ok(reads > 0);
      // The same budget guards against an unbounded negative-position loop.
      assert.strictEqual(indexOf(text, '🍐', -Infinity), 0);
    } finally {
      spy.mockRestore();
    }
  });
});

# Geometry

Olympiad geometry is almost always vectors with integer coordinates. As long as you compute in `long long`, there are no precision errors at all. Switch to `double` only where you can't do without it, for example when printing lengths.

## Cross product

A point and a vector are stored the same way. The main operation is the cross product `cross(a, b) = a.x·b.y − a.y·b.x`. Its sign shows where `b` turns relative to `a`: greater than zero means counterclockwise (left), less means clockwise, and zero means the vectors are collinear. Its absolute value is twice the area of the triangle on these vectors.

```cpp
struct P {
    long long x, y;
    P operator-(const P& o) const { return {x - o.x, y - o.y}; }
};
long long cross(P a, P b) { return a.x * b.y - a.y * b.x; }
// > 0: c is left of the ray a→b, < 0: right, 0: on the line ab
long long orient(P a, P b, P c) { return cross(b - a, c - a); }
```

With coordinates up to `10⁹`, differences reach `2·10⁹`, and `cross` reaches `8·10¹⁸`. That still fits into `long long`, but with almost no margin.

## Segment intersection

Segments `AB` and `CD` intersect if `C` and `D` lie on different sides of the line `AB`, and `A` and `B` lie on different sides of `CD`. Touching is handled separately: an endpoint of one segment lies on the other.

```cpp
int sgn(long long v) { return (v > 0) - (v < 0); }
// c is on the segment ab, given that the points are already known to be collinear
bool onSegment(P a, P b, P c) {
    return min(a.x, b.x) <= c.x && c.x <= max(a.x, b.x) && min(a.y, b.y) <= c.y && c.y <= max(a.y, b.y);
}
bool intersect(P a, P b, P c, P d) {
    int d1 = sgn(orient(a, b, c)), d2 = sgn(orient(a, b, d));
    int d3 = sgn(orient(c, d, a)), d4 = sgn(orient(c, d, b));
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;
    return (d1 == 0 && onSegment(a, b, c)) || (d2 == 0 && onSegment(a, b, d)) ||
           (d3 == 0 && onSegment(c, d, a)) || (d4 == 0 && onSegment(c, d, b));
}
```

## Area and lattice points

The shoelace formula: twice the area of a polygon equals the absolute value of the sum of `cross(p[i], p[i+1])` over all sides. For a polygon with integer vertices it's an integer, so store twice the area and don't divide by 2 too early.

```cpp
long long area2 = 0;
for (int i = 0; i < n; i++) area2 += cross(p[i], p[(i + 1) % n]);
area2 = llabs(area2);   // twice the area
```

Pick's theorem relates area to lattice points: `S = I + B/2 − 1`, where `I` is the number of points strictly inside and `B` the number on the boundary. A side with vector `(dx, dy)` has `gcd(|dx|, |dy|)` boundary points, not counting one of the endpoints.

## Convex hull

Andrew's algorithm: sort the points by `x`, then by `y`, and build the lower and upper chains. A new point pops the previous one until the turn becomes a left turn. The time is `O(n log n)`, all in integers.

```cpp
vector<P> hull(vector<P> pts) {
    sort(pts.begin(), pts.end(), [](P a, P b) { return a.x < b.x || (a.x == b.x && a.y < b.y); });
    int n = pts.size(), k = 0;
    if (n < 3) return pts;
    vector<P> h(2 * n);
    for (int i = 0; i < n; i++) {                     // lower chain
        while (k >= 2 && orient(h[k - 2], h[k - 1], pts[i]) <= 0) k--;
        h[k++] = pts[i];
    }
    for (int i = n - 2, lo = k + 1; i >= 0; i--) {    // upper chain
        while (k >= lo && orient(h[k - 2], h[k - 1], pts[i]) <= 0) k--;
        h[k++] = pts[i];
    }
    h.resize(k - 1);   // the last point coincides with the first
    return h;
}
```

The condition `<= 0` drops points lying on the sides of the hull. If they're needed in the answer, change the condition to `< 0` and handle separately the case when all points are on one line.

## Walkthrough: Point in Polygon

[Point in Polygon](/problems/cses-2192): for each of `m` points, determine whether it lies inside the polygon, outside, or on the boundary.

First check the boundary: a point lies on a side if it's collinear with it and falls into its bounding box. Otherwise cast a ray from the point to the right and count how many sides it crosses. An odd number means the point is inside. Vertices on the ray are easy to count twice, so a side counts as crossed only if its endpoints are on different sides of the horizontal line: one strictly above the point, the other not above. To check that the crossing is to the right of the point, the sign of `orient` is enough, with no division.

```cpp
for (P q : queries) {
    bool boundary = false, inside = false;
    for (int i = 0; i < n; i++) {
        P a = p[i], b = p[(i + 1) % n];
        if (orient(a, b, q) == 0 && onSegment(a, b, q)) boundary = true;
        if ((a.y > q.y) != (b.y > q.y)) {            // the side crosses the horizontal line through q
            if (a.y > b.y) swap(a, b);               // now the side points upward
            if (orient(a, b, q) > 0) inside = !inside;   // q is on the left, so the side is to the right of q
        }
    }
    cout << (boundary ? "BOUNDARY" : inside ? "INSIDE" : "OUTSIDE") << '\n';
}
```

## Common mistakes

- Switching to `double` without need: comparisons with zero become imprecise.
- Overflow: `cross` of coordinates up to `10⁹` still fits into `long long`, but a product of three such numbers doesn't.
- Forgetting the case of collinear points: in segment intersection, in the hull, in the boundary check.
- Dividing the area by 2 in integers and losing the half. Store twice the area.

## Check yourself

?? How do you tell that three points are on one line?
`orient(a, b, c) = 0`: the vectors `b − a` and `c − a` are collinear.

?? Why is twice the area of a polygon with integer vertices an integer?
It equals a sum of cross products of vectors with integer coordinates, and such a sum is an integer.

?? How many lattice points lie on the segment from (0, 0) to (6, 4), endpoints included?
gcd(6, 4) + 1 = 3: the points (0, 0), (3, 2) and (6, 4).

## Further reading

- [Oriented area of a triangle](http://e-maxx.ru/algo/oriented_area), [segment intersection](http://e-maxx.ru/algo/segments_intersection_checking), [convex hull](http://e-maxx.ru/algo/convex_hull_graham) and [Pick's theorem](http://e-maxx.ru/algo/pick_grid_theorem) on e-maxx (in Russian).
- [Convex hull](https://cp-algorithms.com/geometry/convex-hull.html), [Area of simple polygon](https://cp-algorithms.com/geometry/area-of-simple-polygon.html) and [Pick's theorem](https://cp-algorithms.com/geometry/picks-theorem.html) on cp-algorithms.

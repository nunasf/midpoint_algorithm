/*
** UC: 21020 - Computação Gráfica
** E-fólio A 2023-24
**
** Aluno: 1903109 - Nuno Figueiredo
*/

// Implementation of the generalized midpoint line drawing algorithm 
// (Bresenham's algorithm)

export function lineMP(p1, p2) {
    // Initialize starting and ending points
    let x1 = p1.x, y1 = p1.y;
    let x2 = p2.x, y2 = p2.y;
    
    // Calculate the differences in x and y directions
    let dx = Math.abs(x2 - x1);
    let dy = Math.abs(y2 - y1);
    
    // Determine the direction of the line (positive or negative slope)
    let sx = (x1 < x2) ? 1 : -1;
    let sy = (y1 < y2) ? 1 : -1;
    
    // Swap flag to keep track of whether the axes were swapped
    let swapped = false;
    if (dy > dx) {
        // Swap x and y if dy is greater than dx for simplification
        [x1, y1, x2, y2] = [y1, x1, y2, x2];
        [dx, dy] = [dy, dx];
        [sx, sy] = [sy, sx];
        swapped = true;
    }
    
    // Decision variable to choose the next point
    let d = 2 * dy - dx;
    let incrE = 2 * dy; // Increment used for moving East
    let incrNE = 2 * (dy - dx); // Increment used for moving NorthEast
    
    let x = x1, y = y1;
    let points = []; // Array to store the calculated points

    // Iteratively calculate each point along the line
    for (let i = 0; i <= dx; i++) {
         // Add the current point to the list, swapping back if axes were swapped
        points.push(swapped ? {x: y, y: x} : {x: x, y: y});

         // Update the decision variable and the x, y coordinates for the next point
        if (d <= 0) {
            d += incrE; // Move East
        } else {
            y += sy; // Update the y-coordinate by one step vertically
            d += incrNE; // Move NorthEast
        }
        x += sx; // Update the x-coordinate by one step horizontally
    }
    
    // Return the list of points that form the line
    return points;
}
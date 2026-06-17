import random
import copy

class PythonSudokuSolver:
    def __init__(self):
        self.board = [[0]*9 for _ in range(9)]
        self.history = []

    def load_board(self, flat_board):
        for r in range(9):
            for c in range(9):
                self.board[r][c] = flat_board[r * 9 + c]

    def get_flat_board(self):
        flat = []
        for r in range(9):
            for c in range(9):
                flat.append(self.board[r][c])
        return flat

    def is_valid(self, row, col, num):
        # Cek baris
        for x in range(9):
            if self.board[row][x] == num: return False

        # Cek kolom
        for x in range(9):
            if self.board[x][col] == num: return False

        # Cek kotak 3x3
        start_row = row - (row % 3)
        start_col = col - (col % 3)
        for i in range(3):
            for j in range(3):
                if self.board[i + start_row][j + start_col] == num: return False

        return True

    def solve_dfs_visual(self):
        self.history = []
        # Return tuple (success_boolean, history_list)
        success = self._solve_dfs()
        return success, self.history

    def _solve_dfs(self):
        for row in range(9):
            for col in range(9):
                if self.board[row][col] == 0:
                    for num in range(1, 10):
                        if self.is_valid(row, col, num):
                            self.board[row][col] = num
                            
                            # Catat langkah "mencoba"
                            self.history.append({"row": row, "col": col, "val": num, "isTrying": True})

                            if self._solve_dfs():
                                return True
                            else:
                                self.board[row][col] = 0
                                # Catat langkah "kembali" (backtrack)
                                self.history.append({"row": row, "col": col, "val": 0, "isTrying": False})
                    
                    return False
        return True

    def generate(self, difficulty):
        self.board = [[0]*9 for _ in range(9)]
        
        # Isi diagonal 3x3 block
        for i in range(0, 9, 3):
            self.fill_box(i, i)

        # Selesaikan sisanya (tanpa visual)
        self._solve_dfs_instant()
        
        remove_count = 40 # medium
        if difficulty == 'easy': remove_count = 30
        if difficulty == 'hard': remove_count = 55

        count = remove_count
        while count != 0:
            cell_id = random.randint(0, 80)
            i = cell_id // 9
            j = cell_id % 9
            if self.board[i][j] != 0:
                self.board[i][j] = 0
                count -= 1
                
        return self.get_flat_board()

    def fill_box(self, row_start, col_start):
        for i in range(3):
            for j in range(3):
                while True:
                    num = random.randint(1, 9)
                    if self.is_safe_in_box(row_start, col_start, num):
                        self.board[row_start + i][col_start + j] = num
                        break

    def is_safe_in_box(self, row_start, col_start, num):
        for i in range(3):
            for j in range(3):
                if self.board[row_start + i][col_start + j] == num:
                    return False
        return True

    def _solve_dfs_instant(self):
        for row in range(9):
            for col in range(9):
                if self.board[row][col] == 0:
                    for num in range(1, 10):
                        if self.is_valid(row, col, num):
                            self.board[row][col] = num
                            if self._solve_dfs_instant():
                                return True
                            else:
                                self.board[row][col] = 0
                    return False
        return True

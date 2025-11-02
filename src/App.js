import { useState } from "react";
import "./App.css";

export default function App() {
  return (
    <>
      <header className="header">
        <em>Eat N Split</em>
      </header>
      <div className="display">
        <Friendlist />
      </div>
    </>
  );
}

function Friendlist() {
  const [friends, setFriends] = useState([]);
  const [img, setImg] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState(null);

  const handleAddFriend = (e) => {
    e.preventDefault();

    const newFriend = {
      id: Date.now(),
      img,
      name,
      amount: Number(amount) || 0,
    };

    setFriends([...friends, newFriend]);
    setImg("");
    setName("");
    setAmount("");
    setShowForm(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImg(URL.createObjectURL(file)); // preview
    }
  };

  const handleRemoveFriend = (id) => {
    setFriends(friends.filter((f) => f.id !== id));
  };

  const handleUpdateFriend = (id, balanceChange) => {
    setFriends((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, amount: f.amount + balanceChange } : f
      )
    );
  };

  return (
    <div className="friendList">
      <div>
        {/* Friends List */}
        {friends.map((friend) => (
          <div className="friend" key={friend.id}>
            <div>
              <img
                src={friend.img || "./logo512.png"}
                alt={friend.name || "default"}
                width="50"
              />
            </div>
            <div className="name">
              <div>{friend.name}</div>
              <div>
                you owe {friend.name} {friend.amount}$
              </div>
            </div>
            <div>
              <button
                className="Select"
                onClick={() => setSelectedFriend(friend)}
              >
                Select
              </button>
              <button
                className="Remove"
                onClick={() => handleRemoveFriend(friend.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}

        {/* Add Friend Button */}
        <div className="addfriend">
          <button onClick={() => setShowForm(!showForm)}>Add Friend</button>
        </div>

        {/* Form */}
        {showForm && (
          <form onSubmit={handleAddFriend}>
            <input type="file" accept="image/*" onChange={handleImageChange} />
            {img && <img src={img} alt="preview" width="50" />}
            <input
              type="text"
              placeholder="Friend Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <button type="submit">Save</button>
          </form>
        )}
      </div>

      {/* Show SplitBill only when friend is selected */}
      <div>
        {selectedFriend && (
          <SplitBill
            friend={selectedFriend}
            onClose={() => setSelectedFriend(null)}
            onUpdate={handleUpdateFriend}
          />
        )}
      </div>
    </div>
  );
}

function SplitBill({ friend, onClose, onUpdate }) {
  const [total, setTotal] = useState("");
  const [myExpense, setMyExpense] = useState("");
  const [payer, setPayer] = useState("");

  // auto calculate friend's expense
  const friendExpense =
    total && myExpense ? Number(total) - Number(myExpense) : 0;

  const handleSplit = () => {
    const myExp = Number(myExpense);
    const frExp = friendExpense;

    let balanceChange = 0;

    if (payer === "you") {
      // you pay → friend owes you their part
      balanceChange = frExp; // positive
    } else if (payer === friend.name) {
      // friend pays → you owe friend
      balanceChange = -myExp; // negative
    }

    onUpdate(friend.id, balanceChange);
    onClose();
  };

  return (
    <div className="bill">
      <h1>Split the bill with {friend.name}</h1>
      <div className="split">
        <p>
          💵 Bill money :{" "}
          <input
            type="number"
            value={total}
            placeholder="$"
            onChange={(e) => setTotal(e.target.value)}
          />
        </p>
        <p>
          Your expense :{" "}
          <input
            type="number"
            value={myExpense}
            placeholder="$"
            onChange={(e) => setMyExpense(e.target.value)}
          />
        </p>
        <p>
          {friend.name}'s expense : {friendExpense}
        </p>
        <p>
          Who will pay the bill :{" "}
          <select value={payer} onChange={(e) => setPayer(e.target.value)}>
            <option value="">--Select--</option>
            <option value="you">You</option>
            <option value={friend.name}>{friend.name}</option>
          </select>
        </p>
        <button onClick={handleSplit}>Split Bill</button>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
